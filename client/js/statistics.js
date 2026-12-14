(function () {
  'use strict';

  let wpmChart = null;
  let accChart = null;

  async function loadStats() {
    const timeframe = document.getElementById('filterTimeframe').value;
    const mode = document.getElementById('filterMode').value;
    const language = document.getElementById('filterLanguage').value;

    const params = new URLSearchParams({ timeframe, mode, language });
    const data = await window.ApiClient.get(`/api/stats/me?${params.toString()}`);
    const s = data.summary;

    document.getElementById('statTotalRaces').textContent = s.totalRaces;
    document.getElementById('statTotalWins').textContent = s.totalWins;
    document.getElementById('statWinRate').textContent = `${s.winRate}%`;
    document.getElementById('statBestWpm').textContent = s.bestWpm;
    document.getElementById('statAvgWpm').textContent = s.avgWpm;
    document.getElementById('statBestCpm').textContent = s.bestCpm;
    document.getElementById('statAvgAcc').textContent = `${s.avgAccuracy}%`;
    document.getElementById('statFastestTime').textContent = window.AppUI.formatDurationMs(s.fastestTimeMs);
    document.getElementById('statTotalChars').textContent = s.totalCorrectChars.toLocaleString();

    renderHistoryTable(data.history || []);
    renderCharts(data.history || []);
  }

  function renderHistoryTable(history) {
    const tbody = document.getElementById('historyTableBody');
    if (!history.length) {
      tbody.innerHTML = `<tr><td colspan="8" class="text-muted" style="text-align:center;padding:24px;">No completed races found for selected filters.</td></tr>`;
      return;
    }

    tbody.innerHTML = history
      .map((row) => {
        const posBadge =
          row.finish_position === 1
            ? `<span class="badge badge-green">#1 WIN</span>`
            : `<span class="badge badge-muted">#${row.finish_position}</span>`;
        const pb = row.is_personal_best ? `<span class="badge badge-orange">PB</span>` : '';
        const dateStr = new Date(row.created_at).toLocaleDateString();
        return `
          <tr>
            <td>${posBadge} ${pb}</td>
            <td><span class="badge badge-primary">${row.race_mode}</span></td>
            <td>${row.language.toUpperCase()} · ${row.difficulty}</td>
            <td style="font-weight:800;color:var(--neon-green);">${Number(row.average_wpm).toFixed(1)} WPM</td>
            <td>${Math.round(row.cpm)} CPM</td>
            <td>${Number(row.accuracy).toFixed(1)}%</td>
            <td>${window.AppUI.formatDurationMs(row.finish_time_ms)}</td>
            <td class="text-muted">${dateStr}</td>
          </tr>
        `;
      })
      .join('');
  }

  function renderCharts(history) {
    if (typeof Chart === 'undefined') return;
    const chronological = [...history].reverse().slice(-20);
    const labels = chronological.map((_, i) => `Race ${i + 1}`);
    const wpmData = chronological.map((r) => Number(r.average_wpm));
    const cpmData = chronological.map((r) => Number(r.cpm));
    const accData = chronological.map((r) => Number(r.accuracy));

    const wpmCtx = document.getElementById('wpmHistoryChart');
    const accCtx = document.getElementById('accHistoryChart');

    if (wpmChart) wpmChart.destroy();
    if (accChart) accChart.destroy();

    wpmChart = new Chart(wpmCtx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Average WPM',
            data: wpmData,
            borderColor: '#5B8CFF',
            backgroundColor: 'rgba(91, 140, 255, 0.16)',
            tension: 0.3,
            fill: true
          },
          {
            label: 'CPM',
            data: cpmData,
            borderColor: '#69F0AE',
            backgroundColor: 'transparent',
            borderDash: [5, 5],
            tension: 0.3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#A0A7B4' } } },
        scales: {
          x: { ticks: { color: '#A0A7B4' }, grid: { color: 'rgba(255,255,255,0.05)' } },
          y: { ticks: { color: '#A0A7B4' }, grid: { color: 'rgba(255,255,255,0.05)' } }
        }
      }
    });

    accChart = new Chart(accCtx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Accuracy %',
            data: accData,
            backgroundColor: '#FF9F43',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#A0A7B4' } } },
        scales: {
          x: { ticks: { color: '#A0A7B4' }, grid: { display: false } },
          y: { min: 0, max: 100, ticks: { color: '#A0A7B4' }, grid: { color: 'rgba(255,255,255,0.05)' } }
        }
      }
    });
  }

  function setupBackupModal() {
    const modal = document.getElementById('backupModal');
    const openBtn = document.getElementById('openBackupModalBtn');
    const closeBtn = document.getElementById('closeBackupModalBtn');
    const exportArea = document.getElementById('exportCodeArea');
    const copyBtn = document.getElementById('copyBackupBtn');
    const restoreForm = document.getElementById('restoreBackupForm');

    openBtn.addEventListener('click', async () => {
      modal.classList.add('open');
      try {
        const code = await window.GuestManager.exportRecoveryCode();
        exportArea.value = code;
      } catch (err) {
        exportArea.value = 'Unable to generate backup code';
      }
    });

    closeBtn.addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });

    copyBtn.addEventListener('click', async () => {
      if (!exportArea.value) return;
      await navigator.clipboard.writeText(exportArea.value);
      window.AppUI.showToast('Recovery code copied to clipboard!', 'success');
    });

    restoreForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('restoreCodeInput');
      try {
        const restored = await window.GuestManager.restoreRecoveryCode(input.value);
        window.AppUI.updateNavbarGuest(restored);
        window.AppUI.showToast(`Restored profile: ${restored.nickname}`, 'success');
        modal.classList.remove('open');
        await loadStats();
      } catch (err) {
        window.AppUI.showToast(err.message || 'Invalid recovery code', 'error');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    await window.AppUI.initCommon();
    ['filterTimeframe', 'filterMode', 'filterLanguage'].forEach((id) => {
      document.getElementById(id).addEventListener('change', loadStats);
    });
    setupBackupModal();
    await loadStats();
  });
})();
