// 人生模擬器的核心邏輯引擎

class LifeSimulator {
    constructor(age, currentStatus, goals, years, difficulty) {
        this.startAge = parseInt(age);
        this.currentStatus = currentStatus;
        this.goals = goals.split('\n').filter(g => g.trim());
        this.years = parseInt(years);
        this.difficulty = difficulty;
        this.results = [];
        this.events = this.generateEvents();
    }

    // 生成隨機事件
    generateEvents() {
        const positiveEvents = [
            '升職機會出現',
            '獲得意外獎金',
            '遇到貴人指導',
            '新技能培訓完成',
            '項目成功獲得認可',
            '薪資大幅提升',
            '建立重要人脈',
            '投資獲得不錯回報',
            '開展副業成功',
            '完成重要學習'
        ];

        const negativeEvents = [
            '工作出現挫折',
            '經歷一次失敗',
            '遭遇人際衝突',
            '投資虧損',
            '健康小問題',
            '計畫出現延誤',
            '市場環境變化',
            '職位調整',
            '突然支出',
            '時間管理問題'
        ];

        const neutralEvents = [
            '日常工作進展',
            '學習新知識',
            '維持現狀',
            '完成日常任務',
            '穩定發展',
            '積累經驗'
        ];

        // 根據難度調整事件比例
        const difficultyMultiplier = {
            'easy': { positive: 0.5, negative: 0.1 },
            'normal': { positive: 0.3, negative: 0.2 },
            'hard': { positive: 0.15, negative: 0.35 }
        };

        const multiplier = difficultyMultiplier[this.difficulty];

        return {
            positive: positiveEvents,
            negative: negativeEvents,
            neutral: neutralEvents,
            multiplier: multiplier
        };
    }

    // 計算單個目標的達成度
    calculateGoalProgress(goal, yearsPassed) {
        const goalLower = goal.toLowerCase();
        const statusLower = this.currentStatus.toLowerCase();

        // 各類目標的基礎概率和進度
        let baseProgress = 0;
        let yearsForCompletion = this.years;

        // 分析目標類型並計算進度
        if (goalLower.includes('主管') || goalLower.includes('升職') || goalLower.includes('晉升')) {
            baseProgress = Math.min(100, (yearsPassed / 5) * 60 + this.randomRange(-10, 20));
            yearsForCompletion = 5;
        } else if (goalLower.includes('百萬') || goalLower.includes('存') || goalLower.includes('儲蓄')) {
            baseProgress = Math.min(100, (yearsPassed / this.years) * 50 + this.randomRange(-15, 15));
        } else if (goalLower.includes('結婚') || goalLower.includes('成家') || goalLower.includes('家庭')) {
            baseProgress = Math.min(100, (yearsPassed / 3) * 70 + this.randomRange(-20, 20));
        } else if (goalLower.includes('創業') || goalLower.includes('開公司')) {
            baseProgress = Math.min(100, (yearsPassed / 8) * 80 + this.randomRange(-30, 15));
            yearsForCompletion = 8;
        } else if (goalLower.includes('學位') || goalLower.includes('學習') || goalLower.includes('證書')) {
            baseProgress = Math.min(100, (yearsPassed / 2) * 100 + this.randomRange(-5, 5));
            yearsForCompletion = 2;
        } else {
            baseProgress = Math.min(100, (yearsPassed / this.years) * 60 + this.randomRange(-10, 20));
        }

        // 根據難度調整
        const difficultyAdjustment = {
            'easy': 1.2,
            'normal': 1.0,
            'hard': 0.7
        };

        baseProgress *= difficultyAdjustment[this.difficulty];

        return Math.max(0, Math.min(100, baseProgress));
    }

    // 隨機範圍
    randomRange(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // 獲取隨機事件
    getRandomEvent() {
        const rand = Math.random();
        const { positive, negative, neutral, multiplier } = this.events;

        if (rand < multiplier.positive) {
            return {
                type: 'positive',
                event: positive[Math.floor(Math.random() * positive.length)],
                impact: this.randomRange(5, 15)
            };
        } else if (rand < multiplier.positive + multiplier.negative) {
            return {
                type: 'negative',
                event: negative[Math.floor(Math.random() * negative.length)],
                impact: -this.randomRange(5, 15)
            };
        } else {
            return {
                type: 'neutral',
                event: neutral[Math.floor(Math.random() * neutral.length)],
                impact: this.randomRange(-2, 5)
            };
        }
    }

    // 生成年度摘要
    generateYearSummary(year, yearIndex) {
        const events = [];
        const eventCount = this.randomRange(1, 3);

        for (let i = 0; i < eventCount; i++) {
            events.push(this.getRandomEvent());
        }

        const goalProgresses = this.goals.map(goal => ({
            goal,
            progress: this.calculateGoalProgress(goal, yearIndex + 1)
        }));

        // 計算總體幸福度
        let happiness = 50;
        events.forEach(e => {
            if (e.type === 'positive') happiness += e.impact;
            if (e.type === 'negative') happiness -= e.impact;
        });
        happiness = Math.max(0, Math.min(100, happiness + this.randomRange(-10, 10)));

        return {
            year,
            age: this.startAge + yearIndex,
            events,
            goalProgresses,
            happiness: Math.round(happiness)
        };
    }

    // 執行模擬
    simulate() {
        this.results = [];
        for (let i = 0; i < this.years; i++) {
            const summary = this.generateYearSummary(i + 1, i);
            this.results.push(summary);
        }
        return this.results;
    }

    // 計算最終統計
    getFinalStats() {
        const lastYear = this.results[this.results.length - 1];
        const avgHappiness = Math.round(
            this.results.reduce((sum, y) => sum + y.happiness, 0) / this.results.length
        );

        const goalStats = this.goals.map(goal => {
            const finalProgress = lastYear.goalProgresses.find(g => g.goal === goal)?.progress || 0;
            return {
                goal,
                progress: Math.round(finalProgress),
                achieved: finalProgress >= 80,
                partial: finalProgress >= 50 && finalProgress < 80
            };
        });

        const achievedCount = goalStats.filter(g => g.achieved).length;
        const overallProgress = Math.round(
            goalStats.reduce((sum, g) => sum + g.progress, 0) / goalStats.length
        );

        return {
            finalAge: lastYear.age,
            avgHappiness,
            goalStats,
            overallProgress,
            achievedCount,
            totalGoals: this.goals.length
        };
    }

    // 生成建議
    generateSuggestions(stats) {
        const suggestions = [];

        if (stats.overallProgress < 50) {
            suggestions.push('🎯 目標達成度較低，建議更新策略或調整目標的難度');
            suggestions.push('📚 增加學習和技能提升，有助於提高成功率');
        } else if (stats.overallProgress < 70) {
            suggestions.push('⚡ 再加把勁！目標達成度已經不錯，堅持下去');
            suggestions.push('🤝 尋求導師指導，可加快進展');
        } else {
            suggestions.push('🏆 表現出色！大多數目標已接近達成');
            suggestions.push('🎉 保持動力，繼續執行現有計畫');
        }

        if (stats.avgHappiness > 70) {
            suggestions.push('😊 幸福度很高，生活質量較好');
        } else if (stats.avgHappiness < 40) {
            suggestions.push('💪 幸福度較低，需要調整工作和生活的平衡');
        }

        // 根據特定目標提供建議
        stats.goalStats.forEach(g => {
            if (g.progress < 30 && !g.achieved) {
                const goalText = g.goal.toLowerCase();
                if (goalText.includes('創業')) {
                    suggestions.push('💼 創業目標進展緩慢，建議先積累更多行業經驗');
                } else if (goalText.includes('結婚')) {
                    suggestions.push('💕 建議主動出擊，擴大社交圈');
                } else if (goalText.includes('升職')) {
                    suggestions.push('🚀 升職目標需加強表現，多展示成果和價值');
                }
            }
        });

        return suggestions;
    }
}

// UI 控制器
class UIController {
    constructor() {
        this.history = this.loadHistory();
        this.currentResult = null;
        this.setupEventListeners();
        this.renderHistory();
    }

    setupEventListeners() {
        document.getElementById('simulateBtn').addEventListener('click', () => this.simulate());
        document.getElementById('clearBtn').addEventListener('click', () => this.clearForm());
        document.getElementById('saveResultBtn').addEventListener('click', () => this.saveResult());
    }

    simulate() {
        const age = document.getElementById('age').value;
        const currentStatus = document.getElementById('currentStatus').value;
        const goals = document.getElementById('goals').value;
        const years = document.getElementById('years').value;
        const difficulty = document.getElementById('difficulty').value;

        if (!age || !currentStatus || !goals) {
            alert('請填寫所有必要欄位！');
            return;
        }

        try {
            const simulator = new LifeSimulator(age, currentStatus, goals, years, difficulty);
            simulator.simulate();
            this.currentResult = {
                simulator,
                timestamp: new Date(),
                input: {
                    age,
                    currentStatus,
                    goals: goals.split('\n').filter(g => g.trim()),
                    years,
                    difficulty
                }
            };

            this.displayResult();
        } catch (error) {
            console.error('模擬失敗:', error);
            alert('模擬失敗，請檢查輸入資訊');
        }
    }

    displayResult() {
        const { simulator } = this.currentResult;
        const stats = simulator.getFinalStats();
        const suggestions = simulator.generateSuggestions(stats);

        // 隱藏「無結果」提示
        document.getElementById('noResult').style.display = 'none';
        document.getElementById('resultCard').style.display = 'block';

        // 更新標題
        document.getElementById('resultTitle').textContent = `${this.currentResult.input.goals[0]} 等目標模擬結果`;

        // 更新統計資訊
        document.getElementById('finalAge').textContent = `${stats.finalAge}歲`;
        document.getElementById('goalProgress').textContent = `${stats.overallProgress}%`;
        document.getElementById('happiness').textContent = `${stats.avgHappiness}/100`;

        // 生成時間線
        const timelineHtml = simulator.results.map((yearData, index) => `
            <div class="timeline-item">
                <div class="timeline-year">第${index + 1}年</div>
                <div class="timeline-content">
                    <p><strong>年齡: ${yearData.age}歲 | 幸福度: ${yearData.happiness}/100</strong></p>
                    <p>${yearData.events.map(e => `${e.event} (${e.impact > 0 ? '+' : ''}${e.impact})`).join(' → ')}</p>
                    <p>進度: ${yearData.goalProgresses.map(g => `${g.goal} (${Math.round(g.progress)}%)`).join(', ')}</p>
                </div>
            </div>
        `).join('');

        document.getElementById('timelineContent').innerHTML = timelineHtml;

        // 目標達成情況
        const goalsHtml = stats.goalStats.map(g => {
            const className = g.achieved ? 'goal-achieved' : g.partial ? 'goal-partial' : 'goal-failed';
            const status = g.achieved ? '✅ 已達成' : g.partial ? '⚠️ 部分達成' : '❌ 未達成';
            return `
                <div class="goal-item ${className}">
                    <span class="goal-status">${status}</span>
                    <span>${g.goal} - ${g.progress}%</span>
                </div>
            `;
        }).join('');

        document.getElementById('goalsOutcome').innerHTML = goalsHtml;

        // 建議
        const suggestionsHtml = `<ul class="suggestions-list">${
            suggestions.map(s => `<li>${s}</li>`).join('')
        }</ul>`;

        document.getElementById('suggestions').innerHTML = suggestionsHtml;

        // 顯示對比功能
        if (this.history.length > 0) {
            document.getElementById('comparisonSection').style.display = 'block';
            this.renderComparison();
        }
    }

    saveResult() {
        if (!this.currentResult) {
            alert('沒有結果可保存');
            return;
        }

        this.history.unshift(this.currentResult);
        localStorage.setItem('lifeSimulatorHistory', JSON.stringify(
            this.history.map(h => ({
                timestamp: h.timestamp,
                input: h.input,
                stats: h.simulator.getFinalStats()
            }))
        ));

        this.renderHistory();
        alert('✅ 結果已保存!');
    }

    loadHistory() {
        const data = localStorage.getItem('lifeSimulatorHistory');
        return data ? JSON.parse(data) : [];
    }

    renderHistory() {
        const historyList = document.getElementById('historyList');

        if (this.history.length === 0) {
            historyList.innerHTML = '<p class="empty-message">還沒有模擬記錄</p>';
            return;
        }

        historyList.innerHTML = this.history.map((item, index) => `
            <div class="history-item" onclick="uiController.loadHistoryItem(${index})">
                <div class="history-item-date">${new Date(item.timestamp).toLocaleString('zh-TW')}</div>
                <div class="history-item-goal">${item.input.goals[0]}</div>
                <div class="history-item-progress">
                    <span>達成度: ${item.stats.overallProgress}%</span>
                    <button class="btn btn-delete" onclick="event.stopPropagation(); uiController.deleteHistoryItem(${index})">刪除</button>
                </div>
            </div>
        `).join('');
    }

    loadHistoryItem(index) {
        const item = this.history[index];
        document.getElementById('age').value = item.input.age;
        document.getElementById('currentStatus').value = item.input.currentStatus;
        document.getElementById('goals').value = item.input.goals.join('\n');
        document.getElementById('years').value = item.input.years;
        document.getElementById('difficulty').value = item.input.difficulty;

        // 重新模擬以獲得相同的結果
        this.simulate();
    }

    deleteHistoryItem(index) {
        if (confirm('確定要刪除這條記錄嗎？')) {
            this.history.splice(index, 1);
            localStorage.setItem('lifeSimulatorHistory', JSON.stringify(
                this.history.map(h => ({
                    timestamp: h.timestamp,
                    input: h.input,
                    stats: h.simulator.getFinalStats()
                }))
            ));
            this.renderHistory();
        }
    }

    renderComparison() {
        if (this.history.length < 2 || !this.currentResult) return;

        const comparisonContainer = document.getElementById('comparisonContainer');
        const currentStats = this.currentResult.simulator.getFinalStats();

        // 最近的 3 個結果進行對比
        const compareWith = this.history.slice(0, 2);

        let html = `
            <div class="comparison-card">
                <h3>📊 當前結果</h3>
                <div class="comparison-stat">
                    <span class="comparison-stat-label">最終年齡</span>
                    <span class="comparison-stat-value">${currentStats.finalAge}歲</span>
                </div>
                <div class="comparison-stat">
                    <span class="comparison-stat-label">目標達成度</span>
                    <span class="comparison-stat-value">${currentStats.overallProgress}%</span>
                </div>
                <div class="comparison-stat">
                    <span class="comparison-stat-label">幸福度</span>
                    <span class="comparison-stat-value">${currentStats.avgHappiness}/100</span>
                </div>
                <div class="comparison-stat">
                    <span class="comparison-stat-label">達成目標</span>
                    <span class="comparison-stat-value">${currentStats.achievedCount}/${currentStats.totalGoals}</span>
                </div>
            </div>
        `;

        compareWith.forEach((item, i) => {
            html += `
                <div class="comparison-card">
                    <h3>📊 過往結果 #${i + 1}</h3>
                    <div class="comparison-stat">
                        <span class="comparison-stat-label">最終年齡</span>
                        <span class="comparison-stat-value">${item.stats.finalAge}歲</span>
                    </div>
                    <div class="comparison-stat">
                        <span class="comparison-stat-label">目標達成度</span>
                        <span class="comparison-stat-value">${item.stats.overallProgress}%</span>
                    </div>
                    <div class="comparison-stat">
                        <span class="comparison-stat-label">幸福度</span>
                        <span class="comparison-stat-value">${item.stats.avgHappiness}/100</span>
                    </div>
                    <div class="comparison-stat">
                        <span class="comparison-stat-label">達成目標</span>
                        <span class="comparison-stat-value">${item.stats.achievedCount}/${item.stats.totalGoals}</span>
                    </div>
                </div>
            `;
        });

        comparisonContainer.innerHTML = html;
    }

    clearForm() {
        document.getElementById('age').value = '25';
        document.getElementById('currentStatus').value = '';
        document.getElementById('goals').value = '';
        document.getElementById('years').value = '10';
        document.getElementById('difficulty').value = 'normal';
        document.getElementById('resultCard').style.display = 'none';
        document.getElementById('noResult').style.display = 'flex';
        document.getElementById('comparisonSection').style.display = 'none';
    }
}

// 初始化
let uiController;

document.addEventListener('DOMContentLoaded', () => {
    uiController = new UIController();
});
