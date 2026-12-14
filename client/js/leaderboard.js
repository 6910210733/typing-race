(function () {
  'use strict';

  let activeCategory = 'wpm';

  async function loadLeaderboard() {
    const timeframe = document.getElementById('lbTimeframe').value;
    const language = document.getElementById('lbLanguage').value;
    const myGuest = window.GuestManager.getGuest();

    const params = new URLSearchParams({ category: activeCategory, timeframe, language });
    const data = await window.ApiClient.get(`/api/stats/leaderboard?${params.toString()}`);
    const entries = data.entries || [];

    const podiumEl = document.getElementById('podiumGrid');
    const tbody = document.getElementById('leaderboardTableBody');

    if (!entries.length) {
      podiumEl.innerHTML = '';
      tbody.innerHTML = `<tr><td colspan="7" class="text-muted" style="text-align:center;padding:26px;">No leaderboard records yet for this category and language. Complete a race to claim #1!</td></tr>`;
      return;
    }

    const top3 = entries.slice(0, 3);
    podiumEl.innerHTML = top3
      .map((item, i) => {
        const rank = i + 1;
        const primaryStat =
          activeCategory === 'wins'
            ? `${item.total_wins} Wins`
            : activeCategory === 'accuracy'
            ? `${item.avg_accuracy}% Acc`
            : activeCategory === 'time'
            ? window.AppUI.formatDurationMs(item.best_time_ms)
            : language === 'th'
            ? `${item.best_cpm} CPM (${item.best_wpm} WPM)`
            : `${item.best_wpm} WPM`;

        return `
          <div class="podium-card rank-${rank}">
            <div class="badge ${rank === 1 ? 'badge-orange' : 'badge-primary'}" style="margin-bottom:10px;">
              RANK #${rank}
            </div>
            <h3 style="font-size:1.25rem;font-weight:800;margin-bottom:6px;">
              ${window.AppUI.escapeHtml(item.nickname)}
            </h3>
            <div style="font-size:1.55rem;font-weight:900;color:var(--neon-green);">
              ${primaryStat}
            </div>
            <div class="text-muted" style="font-size:0.84rem;margin-top:6px;">
              ${item.total_races} races · ${item.avg_accuracy}% accuracy
            </div>
          </div>
        `;
      })
      .join('');

    tbody.innerHTML = entries
      .map((item, idx) => {
        const rank = idx + 1;
        const isMe = myGuest && myGuest.guest_id === item.guest_id;
        return `
          <tr style="${isMe ? 'background:rgba(91,140,255,0.12);' : ''}">
            <td style="font-weight:900;">#${rank}</td>
            <td style="font-weight:700;">
              ${window.AppUI.escapeHtml(item.nickname)}
              ${isMe ? '<span class="badge badge-primary" style="margin-left:6px;">YOU</span>' : ''}
            </td>
            <td style="font-weight:800;color:var(--neon-green);">${item.best_wpm} WPM</td>
            <td>${item.best_cpm} CPM</td>
            <td>${item.avg_accuracy}%</td>
            <td>${item.total_wins}</td>
            <td>${window.AppUI.formatDurationMs(item.best_time_ms)}</td>
          </tr>
        `;
      })
      .join('');
  }

  document.addEventListener('DOMContentLoaded', async () => {
    await window.AppUI.initCommon();

    document.querySelectorAll('[data-category]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-category]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeCategory = btn.dataset.category;
        loadLeaderboard();
      });
    });

    document.getElementById('lbTimeframe').addEventListener('change', loadLeaderboard);
    document.getElementById('lbLanguage').addEventListener('change', loadLeaderboard);

    await loadLeaderboard();
  });
})();
