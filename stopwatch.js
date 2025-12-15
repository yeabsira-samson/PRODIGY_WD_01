let hours = 0, minutes = 0, seconds = 0;
let timer = null;
let running = false;
let prevHours = 0, prevMinutes = 0, prevSeconds = 0;
let lapTimes = []; 
let lapCounter = 1; 


initializeDisplay();

function start() {
    if (!running) {
        running = true;
        timer = setInterval(() => {
            seconds++;
            if (seconds === 60) {
                seconds = 0;
                minutes++;
                if (minutes === 60) {
                    minutes = 0;
                    hours++;
                    if (hours === 24) hours = 0;
                }
            }
            updateDisplay();
        }, 1000);
    }
}

function pause() {
    running = false;
    clearInterval(timer);
}

function reset() {
    pause();
    hours = minutes = seconds = 0;
    prevHours = prevMinutes = prevSeconds = 0;
    lapTimes = []; 
    lapCounter = 1; 
    updateDisplay();
    updateLapDisplay(); 
}


function lap() {
    if (!running && lapTimes.length === 0) {
        console.log("Start timer first to record laps");
        return;
    }
    
    
    const currentLapTime = {
        id: Date.now(),
        number: lapCounter,
        hours: hours,
        minutes: minutes,
        seconds: seconds,
        totalSeconds: hours * 3600 + minutes * 60 + seconds
    };
    
    
    if (lapTimes.length > 0) {
        const lastLap = lapTimes[lapTimes.length - 1];
        currentLapTime.lapDuration = currentLapTime.totalSeconds - lastLap.totalSeconds;
    } else {
        
        currentLapTime.lapDuration = currentLapTime.totalSeconds;
    }
    
    
    lapTimes.push(currentLapTime);
    
    
    updateLapDisplay();
    
    
    lapCounter++;
}

function updateDisplay() {
    
    const hoursStr = hours.toString().padStart(2, '0');
    const minutesStr = minutes.toString().padStart(2, '0');
    const secondsStr = seconds.toString().padStart(2, '0');
    
    
    const prevHoursStr = prevHours.toString().padStart(2, '0');
    const prevMinutesStr = prevMinutes.toString().padStart(2, '0');
    const prevSecondsStr = prevSeconds.toString().padStart(2, '0');
    
    
    updateSection('hours', hoursStr, prevHoursStr);
    updateSection('minutes', minutesStr, prevMinutesStr);
    updateSection('seconds', secondsStr, prevSecondsStr);
    
    
    prevHours = hours;
    prevMinutes = minutes;
    prevSeconds = seconds;
}

function updateSection(sectionId, currentStr, prevStr) {
    const section = document.getElementById(sectionId);
    const flipCards = section.querySelectorAll('.flip');
    
    
    const digits = currentStr.split('');
    const prevDigits = prevStr ? prevStr.split('') : ['0', '0'];
    
    digits.forEach((digit, index) => {
        if (index < flipCards.length) {
            const flipCard = flipCards[index];
            const topNumber = flipCard.querySelector('.top .number-half');
            const bottomNumber = flipCard.querySelector('.bottom .number-half');
            
            
            if (topNumber) topNumber.textContent = digit;
            if (bottomNumber) bottomNumber.textContent = digit;
            
            
            if (prevDigits && digit !== prevDigits[index] && running) {
                flipCard.classList.add('changing');
                
                
                setTimeout(() => {
                    flipCard.classList.remove('changing');
                }, 600);
            }
        }
    });
}


function updateLapDisplay() {
    let lapsContainer = document.getElementById('lapsContainer');
    
    if (!lapsContainer) {
        lapsContainer = document.createElement('div');
        lapsContainer.id = 'lapsContainer';
        lapsContainer.style.cssText = `
            margin-top: 30px;
            padding: 20px;
            background: rgba(15, 15, 26, 0.9);
            border: 1px solid rgba(0, 255, 157, 0.3);
            border-radius: 10px;
            color: white;
            font-family: 'Courier New', monospace;
            max-height: 300px;
            overflow-y: auto;
        `;
        
        
        const title = document.createElement('h3');
        title.textContent = 'Lap Times';
        title.style.cssText = `
            color: #00ff9d;
            margin: 0 0 15px 0;
            text-align: center;
            font-size: 1.5rem;
            text-shadow: 0 0 10px rgba(0, 255, 157, 0.5);
        `;
        lapsContainer.appendChild(title);
        
        
        const lapsList = document.createElement('div');
        lapsList.id = 'lapsList';
        lapsList.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 10px;
        `;
        lapsContainer.appendChild(lapsList);
        
        
        const buttons = document.querySelector('button[onclick="lap()"]');
        if (buttons && buttons.parentNode) {
            buttons.parentNode.parentNode.appendChild(lapsContainer);
        } else {
            document.body.appendChild(lapsContainer);
        }
    }
    
    
    const lapsList = document.getElementById('lapsList');
    lapsList.innerHTML = '';
    
    
    if (lapTimes.length === 0) {
        const emptyMsg = document.createElement('div');
        emptyMsg.textContent = 'No laps recorded yet';
        emptyMsg.style.cssText = `
            text-align: center;
            color: rgba(255, 255, 255, 0.5);
            font-style: italic;
            padding: 20px;
        `;
        lapsList.appendChild(emptyMsg);
        return;
    }
    
    
    let fastestLap = null;
    let slowestLap = null;
    
    if (lapTimes.length > 1) {
        fastestLap = lapTimes.reduce((prev, current) => 
            (prev.lapDuration < current.lapDuration) ? prev : current
        );
        slowestLap = lapTimes.reduce((prev, current) => 
            (prev.lapDuration > current.lapDuration) ? prev : current
        );
    }
    
    
    [...lapTimes].reverse().forEach((lap) => {
        const lapItem = document.createElement('div');
        lapItem.className = 'lap-item';
        
        
        let itemStyle = `
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 15px;
            background: rgba(0, 255, 157, 0.1);
            border-radius: 8px;
            border: 1px solid rgba(0, 255, 157, 0.2);
            color: #fff;
            font-size: 16px;
        `;
        
        if (lap === fastestLap && lapTimes.length > 1) {
            itemStyle += `
                background: rgba(0, 255, 157, 0.2);
                border-color: #00ff9d;
                box-shadow: 0 0 10px rgba(0, 255, 157, 0.3);
            `;
        } else if (lap === slowestLap && lapTimes.length > 1) {
            itemStyle += `
                background: rgba(255, 100, 100, 0.2);
                border-color: #ff6464;
            `;
        }
        
        lapItem.style.cssText = itemStyle;
        
        
        const totalTime = `${lap.hours.toString().padStart(2, '0')}:${lap.minutes.toString().padStart(2, '0')}:${lap.seconds.toString().padStart(2, '0')}`;
        const lapTime = formatDuration(lap.lapDuration);
        
        lapItem.innerHTML = `
            <div style="color: #00ff9d; font-weight: bold; min-width: 60px;">Lap ${lap.number}</div>
            <div style="margin: 0 10px; flex-grow: 1; text-align: center;">
                <span style="font-size: 18px; letter-spacing: 1px;">${totalTime}</span>
                <span style="color: rgba(255, 255, 255, 0.7); font-size: 14px; margin-left: 10px;">(${lapTime})</span>
            </div>
        `;
        
        lapsList.appendChild(lapItem);
    });
    
    
    lapsContainer.scrollTop = 0;
}


function formatDuration(totalSeconds) {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    
    if (h > 0) {
        return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    } else if (m > 0) {
        return `${m}:${s.toString().padStart(2, '0')}`;
    } else {
        return `${s}s`;
    }
}

function initializeDisplay() {
    
    const sections = ['hours', 'minutes', 'seconds'];
    
    sections.forEach(sectionId => {
        const section = document.getElementById(sectionId);
        const flipCards = section.querySelectorAll('.flip');
        
        flipCards.forEach((flipCard, index) => {
            
            flipCard.innerHTML = '';
            
            
            const top = document.createElement('div');
            top.className = 'top';
            
            const bottom = document.createElement('div');
            bottom.className = 'bottom';
            
            
            const topNumber = document.createElement('div');
            topNumber.className = 'number-half';
            topNumber.textContent = '0';
            
            const bottomNumber = document.createElement('div');
            bottomNumber.className = 'number-half';
            bottomNumber.textContent = '0';
            
            
            topNumber.style.cssText = `
                position: absolute;
                width: 100%;
                height: 200%;
                font-size: clamp(6rem, 13vw, 9rem);
                font-weight: 700;
                color: #00ff9d;
                text-shadow: 0 0 10px rgba(0, 255, 157, 0.5);
                display: flex;
                justify-content: center;
                align-items: flex-start;
                clip-path: polygon(0 0, 100% 0, 100% 50%, 0 50%);
                top: 0;
                line-height: 0.5;
            `;

            bottomNumber.style.cssText = `
                position: absolute;
                width: 100%;
                height: 200%;
                font-size: clamp(6rem, 13vw, 9rem);
                font-weight: 700;
                color: #00ff9d;
                text-shadow: 0 0 10px rgba(0, 255, 157, 0.5);
                display: flex;
                justify-content: center;
                align-items: flex-end;
                clip-path: polygon(0 50%, 100% 50%, 100% 100%, 0 100%);
                bottom: 0;
                line-height: 0.8;
            `;
            
            
            top.appendChild(topNumber);
            bottom.appendChild(bottomNumber);
            
            flipCard.appendChild(top);
            flipCard.appendChild(bottom);
        });
    });
    
    
    updateDisplay();
}


window.addEventListener('DOMContentLoaded', () => {
    initializeDisplay();
});