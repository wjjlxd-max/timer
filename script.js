/**
 * 计时器应用主逻辑
 * 实现开始、暂停、重置功能
 */

class Timer {
    constructor() {
        // 获取DOM元素
        this.timeDisplay = document.getElementById('timeDisplay');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.statusIndicator = document.getElementById('statusIndicator');
        this.statusDot = this.statusIndicator.querySelector('.status-dot');
        this.statusText = this.statusIndicator.querySelector('.status-text');
        
        // 计时器状态
        this.startTime = 0;           // 开始时间戳
        this.pausedTime = 0;          // 暂停时的时间
        this.isRunning = false;       // 是否正在运行
        this.isPaused = false;        // 是否暂停
        this.intervalId = null;       // 定时器ID
        
        // 绑定事件监听器
        this.bindEvents();
        
        // 初始化状态
        this.updateStatus('ready');
    }
    
    /**
     * 绑定所有事件监听器
     */
    bindEvents() {
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        
        // 键盘快捷键支持
        document.addEventListener('keydown', (e) => {
            // 空格键：开始/暂停
            if (e.code === 'Space') {
                e.preventDefault();
                if (this.isRunning && !this.isPaused) {
                    this.pause();
                } else if (!this.isRunning || this.isPaused) {
                    this.start();
                }
            }
            // R键：重置
            else if (e.code === 'KeyR') {
                e.preventDefault();
                this.reset();
            }
        });
    }
    
    /**
     * 开始计时
     */
    start() {
        if (!this.isRunning) {
            // 首次开始
            this.startTime = Date.now() - this.pausedTime;
            this.isRunning = true;
            this.isPaused = false;
        } else if (this.isPaused) {
            // 从暂停状态恢复
            this.startTime = Date.now() - this.pausedTime;
            this.isPaused = false;
        }
        
        // 启动定时器
        this.intervalId = setInterval(() => this.updateDisplay(), 10);
        
        // 更新UI状态
        this.updateButtons();
        this.updateStatus('running');
        this.addRunningAnimation();
    }
    
    /**
     * 暂停计时
     */
    pause() {
        if (this.isRunning && !this.isPaused) {
            this.isPaused = true;
            this.pausedTime = Date.now() - this.startTime;
            
            // 清除定时器
            clearInterval(this.intervalId);
            
            // 更新UI状态
            this.updateButtons();
            this.updateStatus('paused');
            this.removeRunningAnimation();
        }
    }
    
    /**
     * 重置计时器
     */
    reset() {
        // 停止计时器
        this.isRunning = false;
        this.isPaused = false;
        this.startTime = 0;
        this.pausedTime = 0;
        
        // 清除定时器
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        
        // 重置显示
        this.timeDisplay.textContent = '00:00:00';
        
        // 更新UI状态
        this.updateButtons();
        this.updateStatus('ready');
        this.removeRunningAnimation();
    }
    
    /**
     * 更新显示时间
     */
    updateDisplay() {
        const elapsed = Date.now() - this.startTime;
        const time = this.formatTime(elapsed);
        this.timeDisplay.textContent = time;
    }
    
    /**
     * 格式化时间显示
     * @param {number} milliseconds - 毫秒数
     * @returns {string} 格式化后的时间字符串 (HH:MM:SS)
     */
    formatTime(milliseconds) {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    /**
     * 更新按钮状态
     */
    updateButtons() {
        if (!this.isRunning) {
            // 停止状态
            this.startBtn.disabled = false;
            this.pauseBtn.disabled = true;
            this.resetBtn.disabled = true;
        } else if (this.isPaused) {
            // 暂停状态
            this.startBtn.disabled = false;
            this.pauseBtn.disabled = true;
            this.resetBtn.disabled = false;
        } else {
            // 运行状态
            this.startBtn.disabled = true;
            this.pauseBtn.disabled = false;
            this.resetBtn.disabled = false;
        }
    }
    
    /**
     * 更新状态指示器
     * @param {string} status - 状态类型 ('ready', 'running', 'paused')
     */
    updateStatus(status) {
        // 移除所有状态类
        this.statusDot.classList.remove('running', 'paused');
        this.statusIndicator.classList.remove('timer-running');
        
        switch (status) {
            case 'ready':
                this.statusText.textContent = '准备就绪';
                break;
            case 'running':
                this.statusDot.classList.add('running');
                this.statusIndicator.classList.add('timer-running');
                this.statusText.textContent = '正在计时';
                break;
            case 'paused':
                this.statusDot.classList.add('paused');
                this.statusText.textContent = '已暂停';
                break;
        }
    }
    
    /**
     * 添加运行时的动画效果
     */
    addRunningAnimation() {
        document.body.classList.add('timer-running');
    }
    
    /**
     * 移除运行时的动画效果
     */
    removeRunningAnimation() {
        document.body.classList.remove('timer-running');
    }
}

/**
 * 页面加载完成后初始化计时器
 */
document.addEventListener('DOMContentLoaded', () => {
    // 创建计时器实例
    const timer = new Timer();
    
    // 添加页面可见性变化监听，当页面隐藏时暂停计时器
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && timer.isRunning && !timer.isPaused) {
            timer.pause();
        }
    });
    
    // 添加页面卸载前的清理
    window.addEventListener('beforeunload', () => {
        if (timer.intervalId) {
            clearInterval(timer.intervalId);
        }
    });
    
    // 在控制台输出使用说明
    console.log('🎉 计时器已加载完成！');
    console.log('⌨️  快捷键：');
    console.log('   - 空格键：开始/暂停');
    console.log('   - R键：重置');
});

/**
 * 工具函数：防抖
 * @param {Function} func - 要防抖的函数
 * @param {number} wait - 等待时间
 * @returns {Function} 防抖后的函数
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
