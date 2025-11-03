// Minimal boot script for mobile-first app scaffold
(() => {
  function onReady() {
    // Apply configurable globals if present
    try {
      var rootStyle = document.documentElement.style;
      if (window.AppConfig && window.AppConfig.balloon) {
        var cfg = window.AppConfig.balloon;
        if (cfg.width) rootStyle.setProperty('--balloon-width', String(cfg.width));
        if (cfg.aspectRatio) rootStyle.setProperty('--balloon-aspect', String(cfg.aspectRatio));
        if (typeof cfg.scale === 'number') {
          rootStyle.setProperty('--balloon-scale', String(cfg.scale));
        }
      }

      // Obstacle label offsets (exposed via CSS vars)
      if (window.AppConfig && window.AppConfig.obstacles) {
        var ocfg = window.AppConfig.obstacles;
        if (typeof ocfg.labelTimeOffsetPx === 'number') {
          rootStyle.setProperty('--obstacle-label-time', ocfg.labelTimeOffsetPx + 'px');
        }
        if (typeof ocfg.labelHeightOffsetPx === 'number') {
          rootStyle.setProperty('--obstacle-label-height', ocfg.labelHeightOffsetPx + 'px');
        }
      }

      // Background graphics scale (exposed via CSS var)
      if (window.AppConfig && window.AppConfig.backgrounds) {
        var bgcfg = window.AppConfig.backgrounds;
        if (typeof bgcfg.scale === 'number') {
          rootStyle.setProperty('--bg-scale', String(bgcfg.scale));
        }
      }
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('Config apply failed:', e);
    }

    // Set random initial offsets for background layers to avoid synchronized start
    // Each layer gets a random offset between 0 and 90% of its width
    // Also calculate background animation durations based on obstacle speed (18 hours)
    try {
      var bgScale = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bg-scale') || '1');
      var bgWidth = 470 * bgScale;
      
      // Calculate background animation durations based on obstacle speed
      // Obstacle takes 18 hours to cross screen (one artboard width)
      // Background speeds are relative: BG1 slower than obstacle, BG2 slower, BG3 slowest
      var screenWidth = window.innerWidth;
      var hours18 = 18 * 60 * 60 * 1000; // 18 hours in milliseconds
      // Base obstacle duration for one artboard width (470px scaled)
      var baseObstacleDuration = Math.round(hours18 * (bgWidth / screenWidth));
      
      // BG1: 12/10 ratio (was 12s vs 10s obstacle) = 1.2x slower
      // BG2: 15/10 ratio = 1.5x slower
      // BG3: 25/10 ratio = 2.5x slower
      var bg1Duration = Math.round(baseObstacleDuration * 1.2);
      var bg2Duration = Math.round(baseObstacleDuration * 1.5);
      var bg3Duration = Math.round(baseObstacleDuration * 2.5);
      
      // Set CSS variables for background animation durations
      var rootStyle = document.documentElement.style;
      rootStyle.setProperty('--bg1-duration', bg1Duration + 'ms');
      rootStyle.setProperty('--bg2-duration', bg2Duration + 'ms');
      rootStyle.setProperty('--bg3-duration', bg3Duration + 'ms');
      
      // Random offsets between -90% and 0 (negative means already scrolled in)
      var bg1Images = document.querySelectorAll('.bg-layer-1 img');
      var bg2Images = document.querySelectorAll('.bg-layer-2 img');
      var bg3Images = document.querySelectorAll('.bg-layer-3 img');
      
      var offset1 = -Math.random() * bgWidth * 0.9;
      var offset2 = -Math.random() * bgWidth * 0.9;
      var offset3 = -Math.random() * bgWidth * 0.9;
      
      // Apply offset directly to transform for consistent animation
      // For seamless infinite looping: both images use the SAME offset
      // Image 1: left(0) + translateX(offset) → translateX(offset - bgWidth)
      // Image 2: left(bgWidth) + translateX(offset) → translateX(offset - bgWidth)
      // When Image 1 is at end (offset - bgWidth), Image 2 is at (bgWidth + offset - bgWidth) = offset
      // When animation loops, Image 1 resets to offset (exactly where Image 2 is), seamless!
      bg1Images.forEach(function(img, index) {
        img.style.setProperty('--bg-offset', offset1 + 'px');
        // Set initial transform to match animation start
        img.style.transform = 'translateX(' + offset1 + 'px)';
      });
      bg2Images.forEach(function(img, index) {
        img.style.setProperty('--bg-offset', offset2 + 'px');
        img.style.transform = 'translateX(' + offset2 + 'px)';
      });
      bg3Images.forEach(function(img, index) {
        img.style.setProperty('--bg-offset', offset3 + 'px');
        img.style.transform = 'translateX(' + offset3 + 'px)';
      });
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('BG offset setup failed:', e);
    }

    // eslint-disable-next-line no-console
    console.log("Lifted app booted (mobile-first scaffold)");

    // Time-based sky color system
    // Uses real device time - 24 hour cycle based on local time
    function updateSkyBasedOnTime() {
      // Get current device local time
      var now = new Date();
      var hours = now.getHours();
      var minutes = now.getMinutes();
      var timeInMinutes = hours * 60 + minutes;
      
      var rootStyle = document.documentElement.style;
      var skyBottom, skyMiddle, skyTop;
      
      // Fixed times (in minutes from midnight)
      var dawnStart = 6 * 60;    // 6:00
      var dawnEnd = 7 * 60;      // 7:00
      var dayStart = 7 * 60;     // 7:00
      var dayEnd = 18 * 60;      // 18:00
      var duskStart = 18 * 60;   // 18:00
      var duskEnd = 20 * 60;     // 20:00
      var eveningStart = 20 * 60; // 20:00
      var eveningEnd = 22 * 60;  // 22:00
      var nightStart = 22 * 60;  // 22:00
      var nightEnd = 24 * 60;    // 24:00 (midnight)
      
      // Helper function to get sky colors from CSS variables
      function getSkyColor(cssVar) {
        var computed = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim();
        return computed || '#ffffff'; // fallback to white if not found
      }
      
      // Get sky color definitions from CSS variables
      var nightSky = {
        bottom: getSkyColor('--sky-night-bottom'),
        middle: getSkyColor('--sky-night-middle'),
        top: getSkyColor('--sky-night-top')
      };
      var dawnSky = {
        bottom: getSkyColor('--sky-dawn-bottom'),
        middle: getSkyColor('--sky-dawn-middle'),
        top: getSkyColor('--sky-dawn-top')
      };
      var daySky = {
        bottom: getSkyColor('--sky-day-bottom'),
        middle: getSkyColor('--sky-day-middle'),
        top: getSkyColor('--sky-day-top')
      };
      var duskSky = {
        bottom: getSkyColor('--sky-dusk-bottom'),
        middle: getSkyColor('--sky-dusk-middle'),
        top: getSkyColor('--sky-dusk-top')
      };
      var eveningSky = {
        bottom: getSkyColor('--sky-evening-bottom'),
        middle: getSkyColor('--sky-evening-middle'),
        top: getSkyColor('--sky-evening-top')
      };
      
      if (timeInMinutes >= nightStart || timeInMinutes < dawnStart) {
        // Night: 22:00 - 6:00
        skyBottom = nightSky.bottom;
        skyMiddle = nightSky.middle;
        skyTop = nightSky.top;
      } else if (timeInMinutes >= dawnStart && timeInMinutes < dawnEnd) {
        // Dawn: 6:00 - 7:00 (gradual transition)
        var progress = (timeInMinutes - dawnStart) / (dawnEnd - dawnStart);
        skyBottom = interpolateColor(nightSky.bottom, dawnSky.bottom, progress);
        skyMiddle = interpolateColor(nightSky.middle, dawnSky.middle, progress);
        skyTop = interpolateColor(nightSky.top, dawnSky.top, progress);
      } else if (timeInMinutes >= dayStart && timeInMinutes < dayEnd) {
        // Day: 7:00 - 18:00
        skyBottom = daySky.bottom;
        skyMiddle = daySky.middle;
        skyTop = daySky.top;
      } else if (timeInMinutes >= duskStart && timeInMinutes < duskEnd) {
        // Dusk: 18:00 - 20:00 (gradual transition)
        var progress = (timeInMinutes - duskStart) / (duskEnd - duskStart);
        skyBottom = interpolateColor(daySky.bottom, duskSky.bottom, progress);
        skyMiddle = interpolateColor(daySky.middle, duskSky.middle, progress);
        skyTop = interpolateColor(daySky.top, duskSky.top, progress);
      } else if (timeInMinutes >= eveningStart && timeInMinutes < eveningEnd) {
        // Evening: 20:00 - 22:00
        var progress = (timeInMinutes - eveningStart) / (eveningEnd - eveningStart);
        skyBottom = interpolateColor(duskSky.bottom, eveningSky.bottom, progress);
        skyMiddle = interpolateColor(duskSky.middle, eveningSky.middle, progress);
        skyTop = interpolateColor(duskSky.top, eveningSky.top, progress);
      } else {
        // Fallback to night
        skyBottom = nightSky.bottom;
        skyMiddle = nightSky.middle;
        skyTop = nightSky.top;
      }
      
      rootStyle.setProperty('--sky-bottom', skyBottom);
      rootStyle.setProperty('--sky-middle', skyMiddle);
      rootStyle.setProperty('--sky-top', skyTop);
      
      // Apply filters to background layers based on time of day
      // Since the SVG assets now have gradients built-in, we use CSS filters
      // to adjust brightness, saturation, and hue based on time of day
      var bg1Filter, bg2Filter, bg3Filter;
      
      if (timeInMinutes >= nightStart || timeInMinutes < dawnStart) {
        // Night: darker, desaturated, blue-tinted
        // Must match dawn start values for smooth transition
        bg1Filter = 'brightness(0.5) saturate(0.7) hue-rotate(0deg)';
        bg2Filter = 'brightness(0.4) saturate(0.65) hue-rotate(0deg)';
        bg3Filter = 'brightness(0.3) saturate(0.6) hue-rotate(0deg)';
      } else if (timeInMinutes >= dawnStart && timeInMinutes < dawnEnd) {
        // Dawn: warming up, transitioning from night to dawn colors
        var progress = (timeInMinutes - dawnStart) / (dawnEnd - dawnStart);
        bg1Filter = interpolateFilter(
          'brightness(0.5) saturate(0.7) hue-rotate(200deg)',
          'brightness(1.1) saturate(1.2) hue-rotate(350deg)',
          progress
        );
        bg2Filter = interpolateFilter(
          'brightness(0.45) saturate(0.65) hue-rotate(200deg)',
          'brightness(1.0) saturate(1.15) hue-rotate(350deg)',
          progress
        );
        bg3Filter = interpolateFilter(
          'brightness(0.4) saturate(0.6) hue-rotate(200deg)',
          'brightness(0.9) saturate(1.1) hue-rotate(350deg)',
          progress
        );
      } else if (timeInMinutes >= dayStart && timeInMinutes < dayEnd) {
        // Day: smooth transition from dawn to full day brightness
        // Add a short transition period after dawn (first 30 minutes of day)
        var dayTransitionEnd = dayStart + 30; // 30 minutes after day start (7:30)
        if (timeInMinutes < dayTransitionEnd) {
          // Transition from dawn end to day
          var progress = (timeInMinutes - dayStart) / (dayTransitionEnd - dayStart);
          bg1Filter = interpolateFilter(
            'brightness(1.1) saturate(1.2) hue-rotate(350deg)',
            'brightness(1.05) saturate(1.05)',
            progress
          );
          bg2Filter = interpolateFilter(
            'brightness(1.0) saturate(1.15) hue-rotate(350deg)',
            'brightness(0.95) saturate(1.0)',
            progress
          );
          bg3Filter = interpolateFilter(
            'brightness(0.9) saturate(1.1) hue-rotate(350deg)',
            'brightness(0.85) saturate(0.95)',
            progress
          );
        } else {
          // Full day brightness
          bg1Filter = 'brightness(1.05) saturate(1.05)';
          bg2Filter = 'brightness(0.95) saturate(1.0)';
          bg3Filter = 'brightness(0.85) saturate(0.95)';
        }
      } else if (timeInMinutes >= duskStart && timeInMinutes < duskEnd) {
        // Dusk: warming, slightly dimming
        var progress = (timeInMinutes - duskStart) / (duskEnd - duskStart);
        bg1Filter = interpolateFilter(
          'brightness(1.05) saturate(1.05)',
          'brightness(0.85) saturate(1.15) hue-rotate(15deg)',
          progress
        );
        bg2Filter = interpolateFilter(
          'brightness(0.95) saturate(1.0)',
          'brightness(0.8) saturate(1.1) hue-rotate(15deg)',
          progress
        );
        bg3Filter = interpolateFilter(
          'brightness(0.85) saturate(0.95)',
          'brightness(0.75) saturate(1.05) hue-rotate(15deg)',
          progress
        );
      } else if (timeInMinutes >= eveningStart && timeInMinutes < eveningEnd) {
        // Evening: fading to blue
        var progress = (timeInMinutes - eveningStart) / (eveningEnd - eveningStart);
        bg1Filter = interpolateFilter(
          'brightness(0.85) saturate(1.15) hue-rotate(15deg)',
          'brightness(0.6) saturate(0.8) hue-rotate(180deg)',
          progress
        );
        bg2Filter = interpolateFilter(
          'brightness(0.8) saturate(1.1) hue-rotate(15deg)',
          'brightness(0.55) saturate(0.75) hue-rotate(180deg)',
          progress
        );
        bg3Filter = interpolateFilter(
          'brightness(0.75) saturate(1.05) hue-rotate(15deg)',
          'brightness(0.5) saturate(0.7) hue-rotate(180deg)',
          progress
        );
      } else {
        // Fallback to night
        bg1Filter = 'brightness(0.5) saturate(0.7) hue-rotate(200deg)';
        bg2Filter = 'brightness(0.45) saturate(0.65) hue-rotate(200deg)';
        bg3Filter = 'brightness(0.4) saturate(0.6) hue-rotate(200deg)';
      }
      
      // Set filter CSS variables
      rootStyle.setProperty('--bg1-filter', bg1Filter);
      rootStyle.setProperty('--bg2-filter', bg2Filter);
      rootStyle.setProperty('--bg3-filter', bg3Filter);
      
      // Apply similar color filters to the balloon based on time of day
      // Balloon gets darker at night and picks up warm/cool tints during transitions
      var balloonFilter;
      
      if (timeInMinutes >= nightStart || timeInMinutes < dawnStart) {
        // Night: dark, desaturated, blue-tinted
        balloonFilter = 'brightness(0.5) saturate(0.7) hue-rotate(200deg)';
      } else if (timeInMinutes >= dawnStart && timeInMinutes < dawnEnd) {
        // Dawn: warming up, increasing brightness
        var progress = (timeInMinutes - dawnStart) / (dawnEnd - dawnStart);
        balloonFilter = interpolateFilter(
          'brightness(0.5) saturate(0.7) hue-rotate(200deg)',
          'brightness(1.1) saturate(1.2) hue-rotate(350deg)', // Warmer, brighter
          progress
        );
      } else if (timeInMinutes >= dayStart && timeInMinutes < dayEnd) {
        // Day: bright, full color, slight enhancement
        balloonFilter = 'brightness(1.05) saturate(1.05)';
      } else if (timeInMinutes >= duskStart && timeInMinutes < duskEnd) {
        // Dusk: warming, slightly dimming
        var progress = (timeInMinutes - duskStart) / (duskEnd - duskStart);
        balloonFilter = interpolateFilter(
          'brightness(1.05) saturate(1.05)',
          'brightness(0.85) saturate(1.15) hue-rotate(15deg)', // Warmer tones
          progress
        );
      } else if (timeInMinutes >= eveningStart && timeInMinutes < eveningEnd) {
        // Evening: fading to blue
        var progress = (timeInMinutes - eveningStart) / (eveningEnd - eveningStart);
        balloonFilter = interpolateFilter(
          'brightness(0.85) saturate(1.15) hue-rotate(15deg)',
          'brightness(0.6) saturate(0.8) hue-rotate(180deg)', // Cooler, dimmer
          progress
        );
      } else {
        // Fallback to night
        balloonFilter = 'brightness(0.5) saturate(0.7) hue-rotate(200deg)';
      }
      
      rootStyle.setProperty('--balloon-filter', balloonFilter);
    }
    
    // Helper function to interpolate CSS filter values
    // Simplified version - interpolates brightness, saturate, and hue-rotate values
    function interpolateFilter(filter1, filter2, progress) {
      // Extract numeric values from filters (simplified parser)
      function parseFilter(f) {
        var brightness = (f.match(/brightness\(([\d.]+)\)/) || [null, '1'])[1];
        var saturate = (f.match(/saturate\(([\d.]+)\)/) || [null, '1'])[1];
        var hueRotate = (f.match(/hue-rotate\(([\d.]+)deg\)/) || [null, '0'])[1];
        return {
          brightness: parseFloat(brightness) || 1,
          saturate: parseFloat(saturate) || 1,
          hueRotate: parseFloat(hueRotate) || 0
        };
      }
      
      var f1 = parseFilter(filter1);
      var f2 = parseFilter(filter2);
      
      var b = f1.brightness + (f2.brightness - f1.brightness) * progress;
      var s = f1.saturate + (f2.saturate - f1.saturate) * progress;
      var h = f1.hueRotate + (f2.hueRotate - f1.hueRotate) * progress;
      
      return 'brightness(' + b.toFixed(2) + ') saturate(' + s.toFixed(2) + ') hue-rotate(' + Math.round(h) + 'deg)';
    }
    
    // Helper function to interpolate between two hex colors
    function interpolateColor(color1, color2, progress) {
      var c1 = hexToRgb(color1);
      var c2 = hexToRgb(color2);
      if (!c1 || !c2) return color1;
      
      var r = Math.round(c1.r + (c2.r - c1.r) * progress);
      var g = Math.round(c1.g + (c2.g - c1.g) * progress);
      var b = Math.round(c1.b + (c2.b - c1.b) * progress);
      
      return 'rgb(' + r + ', ' + g + ', ' + b + ')';
    }
    
    // Helper function to convert hex color to RGB
    function hexToRgb(hex) {
      var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      } : null;
    }
    
    // Update sky immediately and then very frequently for smooth sped-up cycle
    updateSkyBasedOnTime();
    // Update every minute since we're using real device time
    setInterval(updateSkyBasedOnTime, 60000); // Update every 60 seconds (1 minute)

    // Balloon position logic (20 lines, start at line 10)
    var balloonEl = document.querySelector('.balloon-box');
    var altitudeEl = document.querySelector('.altitude-indicator');
    var currentBalloonLine = 10; // 1 (top) .. 20 (bottom)
    var descentTimer = null;
    var isGameOver = false;
    var balloonDotCount = 0;
    var balloonFloatStartTime = Date.now();
    var taskTimeouts = new WeakMap();
    var allTimeoutIds = new Set();
    var taskIntervals = new WeakMap();
    var allIntervalIds = new Set();
    var baseRespawnTimeoutIds = new Set();

    function clampLine(line) {
      if (line < 1) return 1;
      if (line > 20) return 20;
      return line;
    }

    function updateBalloonPosition() {
      if (!balloonEl) return;
      var topHalf = document.querySelector('.top-half');
      if (!topHalf) return;
      var containerHeight = topHalf.clientHeight;
      var balloonHeight = balloonEl.offsetHeight || 0;
      var halfBalloon = balloonHeight / 2;
      var topMarginPx = 6; // leave a little space from very top
      var bottomMarginPx = 0; // bottom can touch the divider

      var minCenter = topMarginPx + halfBalloon; // highest center
      var maxCenter = Math.max(minCenter, containerHeight - bottomMarginPx - halfBalloon); // lowest center

      // Altitude: ground (0) when line==20; top (20) when line==1
      var altitude = (currentBalloonLine >= 20) ? 0 : (21 - currentBalloonLine);
      if (altitude < 0) altitude = 0; if (altitude > 20) altitude = 20;

      // Map altitude linearly to center position (0 -> maxCenter, 20 -> minCenter)
      var t = altitude / 20;
      var centerY = maxCenter - (maxCenter - minCenter) * t;

      // Add subtle floating movement (gentle up and down bob)
      var floatSpeed = 0.0008; // Speed of floating (radians per ms)
      var floatAmplitude = 4; // Maximum vertical movement in pixels
      var elapsed = Date.now() - balloonFloatStartTime;
      var floatOffset = Math.sin(elapsed * floatSpeed) * floatAmplitude;

      // Use transform for smooth movement instead of changing CSS custom property
      balloonEl.style.transform = 'translateY(-50%) translateY(' + (centerY + floatOffset) + 'px)';
      if (altitudeEl) altitudeEl.textContent = String(Math.round(altitude));
    }

    updateBalloonPosition();

    function triggerGameOver() {
      if (isGameOver) return;
      isGameOver = true;
      if (descentTimer) {
        clearInterval(descentTimer);
        descentTimer = null;
      }
      // Stop obstacle spawning
      if (obstacleSpawnState) {
        obstacleSpawnState.stop();
      }
      var overlay = document.querySelector('[data-game-over]');
      if (overlay) overlay.hidden = false;
    }

    function restartDescent() {
      if (descentTimer) return;
      var lastTime = Date.now();
      
      function descentStep() {
        if (isGameOver) return;
        
        var now = Date.now();
        var deltaTime = now - lastTime;
        lastTime = now;
        
        // Descent rate: 4 height units in 24 hours (real time)
        // 24 hours = 24 * 60 * 60 * 1000 = 86,400,000 ms
        // Rate = 4 units / 86,400,000 ms = lines per ms
        var hours24 = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
        var baseRate = 4 / hours24; // 4 lines per 24 hours = lines per ms
        // Sandbag penalty: each sandbag adds to descent rate
        var sandbagPenalty = balloonDotCount * (1 / hours24); // 1 additional unit per 24 hours per sandbag
        var totalRate = baseRate + sandbagPenalty;
        
        // Update position smoothly without discrete steps
        currentBalloonLine += deltaTime * totalRate;
        currentBalloonLine = clampLine(currentBalloonLine);
        
        updateBalloonPosition();
        
        if (currentBalloonLine >= 20) {
          currentBalloonLine = 20;
          triggerGameOver();
        }
        
        requestAnimationFrame(descentStep);
      }
      
      requestAnimationFrame(descentStep);
    }

    function resetGame() {
      isGameOver = false;
      currentBalloonLine = 10;
      balloonDotCount = 0;
      // Restart obstacle spawning
      if (obstacleSpawnState) {
        obstacleSpawnState.start();
      }
      // Clear all pending timeouts for chosen tasks
      allTimeoutIds.forEach(function(id){ clearTimeout(id); });
      allTimeoutIds.clear();
      taskTimeouts = new WeakMap();
      // Clear base respawn timeouts
      baseRespawnTimeoutIds.forEach(function(id){ clearTimeout(id); });
      baseRespawnTimeoutIds.clear();
      // Clear all countdown intervals
      allIntervalIds.forEach(function(id){ clearInterval(id); });
      allIntervalIds.clear();
      taskIntervals = new WeakMap();
      // Reset task pools
      taskPools = { easy: [], medium: [], difficult: [] };
      // Clear dots UI
      if (balloonEl) {
        var dotsEl = balloonEl.querySelector('.balloon-dots');
        if (dotsEl) dotsEl.innerHTML = '';
      }
      // Close any open modals
      var overlays = [
        document.querySelector('[data-modal-backdrop]'),
        document.querySelector('[data-missed-backdrop]'),
        document.querySelector('[data-create-task-backdrop]')
      ];
      overlays.forEach(function(el){ if (el) el.hidden = true; });
      // Reset tasks list to defaults
      var tl = document.querySelector('.tasks-list');
      if (tl) {
        tl.innerHTML = '';
        // Recreate demo task
        var demoCard = document.createElement('article');
        demoCard.className = 'task-card';
        demoCard.dataset.taskId = 'demo';
        demoCard.dataset.difficulty = 'easy';
        demoCard.dataset.timeoutSeconds = '3600';
        demoCard.dataset.fullText = 'Complete this task and watch the balloon rise!';
        
        var title = document.createElement('div');
        title.className = 'task-title';
        title.textContent = 'Complete this...'; // Truncated for display
        
        var timerContainer = document.createElement('div');
        timerContainer.className = 'task-timer-container';
        
        var btn = document.createElement('button');
        btn.className = 'task-complete-btn';
        btn.type = 'button';
        btn.setAttribute('aria-label', 'Complete Complete this task and watch the balloon rise!');
        btn.textContent = 'Completed';
        btn.style.display = 'none';
        
        demoCard.appendChild(title);
        demoCard.appendChild(timerContainer);
        demoCard.appendChild(btn);
        tl.appendChild(demoCard);
        
        // Initialize the demo task with timeout timer
        var timeoutSeconds = 3600;
        var remaining = timeoutSeconds;
        var dotsContainer = balloonEl ? balloonEl.querySelector('.balloon-dots') : null;
        
        var timer = document.createElement('span');
        timer.className = 'task-timer';
        timer.setAttribute('aria-hidden', 'true');
        var fmt = function(s){
          var days = Math.floor(s / 86400);
          var hours = Math.floor((s % 86400) / 3600);
          var minutes = Math.floor((s % 3600) / 60);
          var parts = [];
          if (days > 0) parts.push(days + 'd');
          parts.push(hours + 'h');
          parts.push(minutes + 'm');
          return parts.join(' ');
        };
        timer.textContent = fmt(remaining);
        timerContainer.appendChild(timer);
        var iid = setInterval(function(){
          remaining -= 1;
          if (remaining >= 0) timer.textContent = fmt(remaining);
          if (remaining <= 0) { clearInterval(iid); allIntervalIds.delete(iid); taskIntervals.delete(demoCard); }
        }, 1000);
        taskIntervals.set(demoCard, iid);
        allIntervalIds.add(iid);
        
        // Set timeout to add dot and remove card
        var fullText = 'Complete this task and watch the balloon rise!';
        var difficulty = 'easy';
        var tid = setTimeout(function(){
          if (demoCard.isConnected) {
            demoCard.remove();
            if (dotsContainer) {
              var dot = document.createElement('span');
              dot.className = 'balloon-dot';
              dot.dataset.label = fullText;
              if (difficulty) dot.dataset.difficulty = difficulty;
              dotsContainer.appendChild(dot);
            }
            balloonDotCount += 1;
          }
        }, timeoutSeconds * 1000);
        taskTimeouts.set(demoCard, tid);
        allTimeoutIds.add(tid);
      }
      // Stop current descent and restart
      if (descentTimer) {
        clearInterval(descentTimer);
        descentTimer = null;
      }
      updateBalloonPosition();
      var overlay = document.querySelector('[data-game-over]');
      if (overlay) overlay.hidden = true;
      restartDescent();
    }

    // Constant descent: +1 line (down) every 10 seconds
    restartDescent();

    // Collision detection with ground obstacles
    function checkCollision() {
      if (!balloonEl) return;
      var obstacles = document.querySelectorAll('.ground-obstacle');
      if (obstacles.length === 0) return;
      
      var balloonRect = balloonEl.getBoundingClientRect();
      
      // More generous collision detection with margin
      var margin = 8; // pixels of tolerance
      var balloonBottom = balloonRect.bottom - margin;
      var balloonTop = balloonRect.top + margin;
      var balloonLeft = balloonRect.left + margin;
      var balloonRight = balloonRect.right - margin;
      
      for (var i = 0; i < obstacles.length; i++) {
        var obstacle = obstacles[i];
        var obstacleRect = obstacle.getBoundingClientRect();
        
        var obstacleTop = obstacleRect.top;
        var obstacleBottom = obstacleRect.bottom;
        var obstacleLeft = obstacleRect.left;
        var obstacleRight = obstacleRect.right;
        
        // Check if balloon overlaps with obstacle (any part touching)
        var horizontalOverlap = (balloonRight > obstacleLeft) && (balloonLeft < obstacleRight);
        var verticalOverlap = (balloonBottom > obstacleTop) && (balloonTop < obstacleBottom);
        
        if (horizontalOverlap && verticalOverlap) {
          triggerGameOver();
          return;
        }
      }
    }

    // Check collision every frame
    // Make the loop persistent so it continues after game restart
    function collisionLoop() {
      // Always continue the loop, but only check collision when game is not over
      if (!isGameOver) {
        checkCollision();
      }
      requestAnimationFrame(collisionLoop);
    }
    collisionLoop();

    // Dynamic obstacle spawning with random intervals
    var obstacleSpawnState = (function initObstacleSpawning(){
      var topHalf = document.querySelector('.top-half');
      if (!topHalf) return null;
      
      var obstacles = [];
      var nextSpawnTime = 0;
      var baseInterval = 3000; // 3 seconds base
      var randomRange = 4000; // ±2 seconds random
      var isRunning = false;
      
      function createObstacle(initialProgress) {
        // initialProgress: 0-1, where 0 = starting position, 1 = finished
        // If undefined, obstacle starts normally
        var obstacle = document.createElement('div');
        obstacle.className = 'ground-obstacle';
        
        // Random size - higher obstacles on average
        var baseSize = 28;
        var scale = (Math.random() < 0.3) ? (1 + Math.random()) : (2 + Math.random() * 2);
        var height = Math.max(1, Math.round(baseSize * scale));
        obstacle.style.height = height + 'px';
        // Width calculated from SVG aspect ratio (129.9 / 255.03 ≈ 0.51)
        var width = Math.round(height * 0.51);
        obstacle.style.width = width + 'px';
        
        // Add obstacle image instead of placeholder shape
        var obstacleImg = document.createElement('img');
        obstacleImg.src = './assets/graphics/Obstacle1.svg';
        obstacleImg.alt = ''; // Decorative, no alt text needed
        obstacleImg.className = 'obstacle-image';
        obstacleImg.setAttribute('aria-hidden', 'true');
        obstacle.appendChild(obstacleImg);

        // Add labels anchored to obstacle top (constant gap)
        var timeLabel = document.createElement('span');
        timeLabel.className = 'label label-time';
        timeLabel.textContent = '0s';
        obstacle.appendChild(timeLabel);

        var heightLabel = document.createElement('span');
        heightLabel.className = 'label label-height';
        heightLabel.textContent = String(Math.round((height / topHalf.clientHeight) * 20));
        obstacle.appendChild(heightLabel);

        // Calculate animation duration: obstacle should take 18 hours to cross screen
        // Distance: from right edge (100% + obstacle width) to left edge (-obstacle width)
        // Total distance = screen width + 2 * obstacle width
        var screenWidth = window.innerWidth;
        var obstacleWidth = width; // Use the calculated obstacle width
        var totalDistance = screenWidth + (obstacleWidth * 2);
        // 18 hours = 18 * 60 * 60 * 1000 = 64,800,000 ms
        var hours18 = 18 * 60 * 60 * 1000; // 18 hours in milliseconds
        // Calculate duration: time = distance / speed, but we want time = 18 hours
        // So we calculate: duration = (totalDistance / screenWidth) * hours18
        // Actually simpler: if obstacle travels screenWidth in 18 hours, and total distance is screenWidth + 2*obstacleWidth
        // Then duration = hours18 * (totalDistance / screenWidth)
        var fullDuration = Math.round(hours18 * (totalDistance / screenWidth));
        
        if (initialProgress !== undefined && initialProgress > 0) {
          // Obstacle is already partway through its journey
          // Use negative animation-delay to jump into the animation at the progress point
          // The animation will continue from that point for the remaining duration
          var remainingDuration = Math.round(fullDuration * (1 - initialProgress));
          var delayMs = Math.round(fullDuration * initialProgress);
          obstacle.style.animation = 'obstacle-sweep ' + fullDuration + 'ms linear';
          obstacle.style.animationDelay = '-' + delayMs + 'ms';
          // Start position is handled by the keyframe animation
          obstacle.style.left = '100%';
        } else {
          // Normal obstacle starting from right
          obstacle.style.animation = 'obstacle-sweep ' + fullDuration + 'ms linear';
          obstacle.style.left = '100%';
        }
        
        // Store current values on dataset as well (not used for render now)
        obstacle.dataset.time = '0';
        obstacle.dataset.height = String(Math.round((height / topHalf.clientHeight) * 20));
        
        // Update info display
        function updateInfo() {
          if (!obstacle.parentNode) return;
          
          var obstacleRect = obstacle.getBoundingClientRect();
          var balloonRect = balloonEl ? balloonEl.getBoundingClientRect() : null;
          
          if (balloonRect) {
            // Calculate time until collision (assuming balloon stays at current altitude)
            // Obstacle speed: screen width in 18 hours
            var screenWidth = window.innerWidth;
            var hours18 = 18 * 60 * 60 * 1000; // 18 hours in milliseconds
            var speed = screenWidth / hours18; // pixels per ms
            
            var distance = obstacleRect.left - balloonRect.right;
            var timeToCollisionMs = Math.max(0, distance / speed);
            var timeToCollisionHours = timeToCollisionMs / (60 * 60 * 1000);
            
            // Format as hours and minutes
            var hours = Math.floor(timeToCollisionHours);
            var minutes = Math.floor((timeToCollisionHours - hours) * 60);
            
            // Format display: "XhYm" on one line or "Ym" if less than 1 hour
            var timeText = '';
            if (hours > 0) {
              timeText = hours + 'h';
              if (minutes > 0) {
                timeText += minutes + 'm';
              }
            } else {
              timeText = minutes + 'm';
            }
            
            // Update labels
            timeLabel.textContent = timeText;
          }
        }
        
        // Update info every 100ms
        var infoInterval = setInterval(updateInfo, 100);
        
        topHalf.appendChild(obstacle);
        obstacles.push(obstacle);
        
        // Remove after animation completes
        var durationToUse = initialProgress !== undefined && initialProgress > 0 
          ? Math.round(fullDuration * (1 - initialProgress))
          : fullDuration;
        setTimeout(function(){
          clearInterval(infoInterval);
          if (obstacle.parentNode) {
            obstacle.parentNode.removeChild(obstacle);
            var index = obstacles.indexOf(obstacle);
            if (index > -1) obstacles.splice(index, 1);
          }
        }, durationToUse);
      }
      
      function scheduleNext() {
        // Always continue the loop, but only spawn when game is not over and running
        if (!isGameOver && isRunning) {
          var now = Date.now();
          if (now >= nextSpawnTime) {
            createObstacle();
            // Next spawn: base interval + random offset
            nextSpawnTime = now + baseInterval + (Math.random() * randomRange - randomRange/2);
          }
        }
        
        requestAnimationFrame(scheduleNext);
      }
      
      function start() {
        if (!isRunning) {
          isRunning = true;
          // Create initial obstacle that's 6 hours into its journey (6/18 = 1/3 progress)
          // This means it has 12 hours remaining until it reaches the balloon
          createObstacle(1/3); // 6 hours / 18 hours = 1/3 progress
          // Schedule next obstacle spawn
          nextSpawnTime = Date.now() + 1000; // Next obstacle after 1 second
        }
      }
      
      function stop() {
        isRunning = false;
      }
      
      // Start scheduling loop (always runs, but only spawns when isRunning is true)
      requestAnimationFrame(scheduleNext);
      start(); // Start spawning initially (creates initial obstacle)
      
      // Return control functions
      return {
        start: start,
        stop: stop
      };
    })();

    // Task completion (event delegation for dynamic tasks)
    var tasksContainer = document.querySelector('.tasks');
    var tasksList = tasksContainer ? tasksContainer.querySelector('.tasks-list') : null;
    var tasksEmpty = tasksContainer ? tasksContainer.querySelector('.tasks-empty') : null;
    // Pools for user-created tasks by difficulty
    var taskPools = { easy: [], medium: [], difficult: [] };
    
    // Function to update empty state visibility
    function updateTasksEmptyState() {
      if (!tasksEmpty || !tasksList) return;
      var hasTasks = tasksList.children.length > 0;
      tasksEmpty.hidden = hasTasks;
      if (!hasTasks) {
        tasksList.hidden = true;
      } else {
        tasksList.hidden = false;
      }
    }
    function createTaskCard(label, difficulty, respawnSeconds, recurrenceInfo) {
      var card = document.createElement('article');
      card.className = 'task-card';
      card.dataset.fullText = label; // Store full text for popup
      if (difficulty) card.dataset.difficulty = difficulty;
      if (respawnSeconds) {
        card.dataset.base = 'true';
        card.dataset.respawnSeconds = String(respawnSeconds);
      }
      if (recurrenceInfo) {
        card.dataset.recurrence = JSON.stringify(recurrenceInfo);
      }
      
      // Truncate text if longer than 13 characters
      var displayText = label.length > 13 ? label.substring(0, 13) + '...' : label;
      
      var title = document.createElement('div');
      title.className = 'task-title';
      title.textContent = displayText;
      
      if (respawnSeconds) {
        var badge = document.createElement('span');
        badge.className = 'task-badge';
        badge.setAttribute('aria-hidden', 'true');
        badge.textContent = Math.round(respawnSeconds / 60) + 'm';
        title.appendChild(document.createTextNode(' '));
        title.appendChild(badge);
      } else if (recurrenceInfo) {
        // Show recurrence info badge
        var badge = document.createElement('span');
        badge.className = 'task-badge';
        badge.setAttribute('aria-hidden', 'true');
        var recurText = '';
        if (recurrenceInfo.type === 'hours') {
          recurText = recurrenceInfo.value + 'h';
        } else if (recurrenceInfo.type === 'days') {
          recurText = 'Daily';
        } else if (recurrenceInfo.type === 'weeks') {
          var days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
          recurText = days[parseInt(recurrenceInfo.value, 10)];
        } else if (recurrenceInfo.type === 'months') {
          if (recurrenceInfo.value === 'last') {
            recurText = 'Last day';
          } else {
            recurText = 'Day ' + recurrenceInfo.value;
          }
        }
        badge.textContent = recurText;
        title.appendChild(document.createTextNode(' '));
        title.appendChild(badge);
      }
      
      // Container for countdown timer (will be added later if task has timeout)
      var timerContainer = document.createElement('div');
      timerContainer.className = 'task-timer-container';
      
      // Hidden button for completion (handled in popup)
      var btn = document.createElement('button');
      btn.className = 'task-complete-btn';
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Complete ' + label);
      btn.textContent = 'Completed';
      btn.style.display = 'none'; // Hidden on card
      card.dataset.completeButton = 'true'; // Store button reference
      
      card.appendChild(title);
      card.appendChild(timerContainer);
      card.appendChild(btn);
      return card;
    }

    // Task detail modal handlers
    var taskDetailBackdrop = document.querySelector('[data-task-detail-backdrop]');
    var taskDetailClose = document.querySelector('[data-task-detail-close]');
    var taskDetailText = document.querySelector('[data-task-detail-text]');
    var taskDetailComplete = document.querySelector('[data-task-detail-complete]');
    var activeTaskCard = null;

    function openTaskDetail(card) {
      if (!taskDetailBackdrop || !taskDetailText) return;
      activeTaskCard = card;
      var fullText = card.dataset.fullText || card.querySelector('.task-title').textContent.replace(/\.\.\.$/, '').trim();
      // Replace \n with <br> for line breaks
      taskDetailText.innerHTML = fullText.replace(/\n/g, '<br>');
      taskDetailBackdrop.hidden = false;
    }

    function closeTaskDetail() {
      if (taskDetailBackdrop) taskDetailBackdrop.hidden = true;
      activeTaskCard = null;
    }

    // Extract task completion logic into reusable function
    function completeTask(card) {
      if (!card) return;
      
      // Move balloon based on difficulty, if present
      var difficulty = (card.dataset && card.dataset.difficulty) ? card.dataset.difficulty : null;
      if (difficulty) {
        var delta = 0;
        if (difficulty === 'easy') delta = 2;
        else if (difficulty === 'medium') delta = 4;
        else if (difficulty === 'difficult') delta = 6;
        
        // Smooth upward movement over 3 seconds (30% of original speed)
        var targetLine = clampLine(currentBalloonLine - delta);
        var startLine = currentBalloonLine;
        var startTime = Date.now();
        var duration = 3000; // ms
        
        function smoothMove() {
          var elapsed = Date.now() - startTime;
          var progress = Math.min(elapsed / duration, 1);
          
          // Ease-out curve for smooth deceleration
          var eased = 1 - Math.pow(1 - progress, 3);
          
          currentBalloonLine = startLine + (targetLine - startLine) * eased;
          updateBalloonPosition();
          
          if (progress < 1) {
            requestAnimationFrame(smoothMove);
          }
        }
        
        requestAnimationFrame(smoothMove);
      }

      // Respawn base tasks after their configured interval
      var respawnSeconds = card.dataset && card.dataset.respawnSeconds ? parseInt(card.dataset.respawnSeconds, 10) : NaN;
      var fullText = card.dataset.fullText || '';
      var titleEl = card.querySelector('.task-title');
      var label = fullText || (titleEl ? (titleEl.childNodes[0] && titleEl.childNodes[0].nodeValue ? titleEl.childNodes[0].nodeValue.trim() : titleEl.textContent.trim()) : 'Task');
      // Clean label from truncation dots
      label = label.replace(/\.\.\.$/, '');
      
      if (!isNaN(respawnSeconds) && respawnSeconds > 0 && tasksList) {
            var rid = setTimeout(function(){
              // Recreate the card with same label/difficulty/respawn
              var newCard = createTaskCard(label, difficulty, respawnSeconds);
              tasksList.appendChild(newCard);
              updateTasksEmptyState();
            }, respawnSeconds * 1000);
        baseRespawnTimeoutIds.add(rid);
      }

      // Cancel any pending timeout for this chosen task (if any)
      var pendingId = taskTimeouts.get(card);
      if (pendingId) {
        clearTimeout(pendingId);
        taskTimeouts.delete(card);
        allTimeoutIds.delete(pendingId);
      }
      var pendingInterval = taskIntervals.get(card);
      if (pendingInterval) {
        clearInterval(pendingInterval);
        taskIntervals.delete(card);
        allIntervalIds.delete(pendingInterval);
      }

      // Remove the card
      card.remove();
      
      // Update empty state
      updateTasksEmptyState();
      
      // Check if game over condition (balloon at max height)
      if (currentBalloonLine === 20) triggerGameOver();
    }

    function completeTaskFromDetail() {
      if (!activeTaskCard) return;
      
      // Check if this is a missed task (from missed tasks modal)
      var isMissedTask = activeTaskCard.classList.contains('missed-task-card');
      
      if (isMissedTask) {
        // Handle missed task completion
        var difficulty = activeTaskCard.dataset.difficulty || null;
        
        // Move balloon up based on difficulty
        if (difficulty) {
          var delta = 0;
          if (difficulty === 'easy') delta = 2;
          else if (difficulty === 'medium') delta = 4;
          else if (difficulty === 'difficult') delta = 6;
          
          var targetLine = clampLine(currentBalloonLine - delta);
          var startLine = currentBalloonLine;
          var startTime = Date.now();
          var duration = 3000; // ms - 30% of original speed (3 seconds)
          
          function smoothMove() {
            var elapsed = Date.now() - startTime;
            var progress = Math.min(elapsed / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            currentBalloonLine = startLine + (targetLine - startLine) * eased;
            updateBalloonPosition();
            if (progress < 1) {
              requestAnimationFrame(smoothMove);
            }
          }
          requestAnimationFrame(smoothMove);
        }
        
        // Remove the corresponding sandbag
        var sandbagId = activeTaskCard.dataset.sandbagId;
        if (sandbagId) {
          var balloonDotsContainer = document.querySelector('.balloon-box .balloon-dots');
          if (balloonDotsContainer) {
            var sandbag = balloonDotsContainer.querySelector('[data-sandbag-id="' + sandbagId + '"]');
            if (sandbag && sandbag.isConnected) {
              sandbag.remove();
              if (balloonDotCount > 0) balloonDotCount -= 1;
            }
          }
        }
        
        // Check if game over condition
        if (currentBalloonLine === 20) triggerGameOver();
      } else {
        // Regular task card completion
        completeTask(activeTaskCard);
      }
      
      closeTaskDetail();
    }

    if (taskDetailClose) taskDetailClose.addEventListener('click', closeTaskDetail);
    if (taskDetailBackdrop) {
      taskDetailBackdrop.addEventListener('click', function(e){
        if (e.target === taskDetailBackdrop) closeTaskDetail();
      });
    }
    if (taskDetailComplete) taskDetailComplete.addEventListener('click', completeTaskFromDetail);

    if (tasksContainer) {
      tasksContainer.addEventListener('click', function(e){
        var target = e.target;
        if (!(target instanceof Element)) return;
        
        // If clicking on task card (but not the timer), open detail modal
        var card = target.closest('.task-card');
        if (card && !target.classList.contains('task-timer') && !target.classList.contains('task-timer-container')) {
          openTaskDetail(card);
          return;
        }
        
        if (target.classList.contains('task-complete-btn')) {
          if (!card) return;
          completeTask(card);
          return;
        }
        
      });
    }

    // Modal open/close behavior
    var chooseBtn = document.querySelector('.choose-btn');
    var modalBackdrop = document.querySelector('[data-modal-backdrop]');
    var modalClose = document.querySelector('.modal-close');

    function setTaskGroupButtonsState() {
      if (!modalBackdrop) return;
      var buttons = modalBackdrop.querySelectorAll('.group-task');
      buttons.forEach(function(btn){
        var label = (btn.textContent || '').toLowerCase();
        var diff = null;
        if (label.indexOf('easy') !== -1) diff = 'easy';
        else if (label.indexOf('medium') !== -1) diff = 'medium';
        else if (label.indexOf('difficult') !== -1) diff = 'difficult';
        if (!diff) return;
        var hasTasks = taskPools[diff] && taskPools[diff].length > 0;
        btn.disabled = !hasTasks;
        btn.setAttribute('aria-disabled', String(!hasTasks));
      });

      // Update pool counts
      var countEasy = modalBackdrop.querySelector('[data-pool-count="easy"]');
      var countMed = modalBackdrop.querySelector('[data-pool-count="medium"]');
      var countDiff = modalBackdrop.querySelector('[data-pool-count="difficult"]');
      if (countEasy) countEasy.textContent = '(' + (taskPools.easy ? taskPools.easy.length : 0) + ' tasks)';
      if (countMed) countMed.textContent = '(' + (taskPools.medium ? taskPools.medium.length : 0) + ' tasks)';
      if (countDiff) countDiff.textContent = '(' + (taskPools.difficult ? taskPools.difficult.length : 0) + ' tasks)';
    }

    function openModal() {
      if (!modalBackdrop) return;
      setTaskGroupButtonsState();
      modalBackdrop.hidden = false;
    }
    function closeModal() { if (modalBackdrop) modalBackdrop.hidden = true; }

    if (chooseBtn) {
      chooseBtn.addEventListener('click', openModal);
    }
    if (modalClose) {
      modalClose.addEventListener('click', closeModal);
    }
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', function(e){
        if (e.target === modalBackdrop) closeModal();
      });
    }

    // Restart button in game over popup
    var restartBtn = document.querySelector('.restart-btn');
    if (restartBtn) {
      restartBtn.addEventListener('click', resetGame);
    }

    // Create tasks modal handlers
    var createBtn = document.querySelector('.footer-create-btn');
    var createBackdrop = document.querySelector('[data-create-task-backdrop]');
    var createClose = document.querySelector('[data-create-task-close]');
    var createForm = document.querySelector('[data-create-task-form]');
    var typeStep = createForm ? createForm.querySelector('[data-step="type"]') : null;
    var detailsStep = createForm ? createForm.querySelector('[data-step="details"]') : null;
    var respawnField = createForm ? createForm.querySelector('[data-respawn-field]') : null;
    var timeoutField = createForm ? createForm.querySelector('[data-timeout-field]') : null;
    var timeoutUnitRadios = timeoutField ? timeoutField.querySelectorAll('input[name="timeout-unit"]') : null;
    var timeoutValueInput = timeoutField ? timeoutField.querySelector('input[name="timeout-value"]') : null;
    var backBtn = createForm ? createForm.querySelector('[data-back-to-type]') : null;
    var typeRadios = createForm ? createForm.querySelectorAll('input[name="type"]') : null;
    var titleEl = document.querySelector('#createTaskTitle');
    
    // Recurrence field references
    var recurrenceTypeRadios = createForm ? createForm.querySelectorAll('input[name="recurrence-type"]') : null;
    var recurrenceHours = createForm ? createForm.querySelector('[data-recurrence-hours]') : null;
    var recurrenceDays = createForm ? createForm.querySelector('[data-recurrence-days]') : null;
    var recurrenceWeeks = createForm ? createForm.querySelector('[data-recurrence-weeks]') : null;
    var recurrenceMonths = createForm ? createForm.querySelector('[data-recurrence-months]') : null;
    
    // Generate month day selector (1-31 + Last day)
    if (recurrenceMonths) {
      var monthdaySelector = recurrenceMonths.querySelector('.monthday-selector');
      if (monthdaySelector) {
        for (var i = 1; i <= 31; i++) {
          var radio = document.createElement('input');
          radio.type = 'radio';
          radio.id = 'monthday-' + i;
          radio.name = 'monthday';
          radio.value = String(i);
          var label = document.createElement('label');
          label.htmlFor = 'monthday-' + i;
          label.textContent = String(i);
          monthdaySelector.appendChild(radio);
          monthdaySelector.appendChild(label);
        }
        // Add "Last day" option
        var lastRadio = document.createElement('input');
        lastRadio.type = 'radio';
        lastRadio.id = 'monthday-last';
        lastRadio.name = 'monthday';
        lastRadio.value = 'last';
        var lastLabel = document.createElement('label');
        lastLabel.htmlFor = 'monthday-last';
        lastLabel.textContent = 'Last';
        monthdaySelector.appendChild(lastRadio);
        monthdaySelector.appendChild(lastLabel);
      }
    }
    
    // Handle recurrence type changes
    if (recurrenceTypeRadios) {
      recurrenceTypeRadios.forEach(function(radio){
        radio.addEventListener('change', function(){
          if (!this.checked) return;
          var val = this.value;
          if (recurrenceHours) recurrenceHours.hidden = val !== 'hours';
          if (recurrenceDays) recurrenceDays.hidden = val !== 'days';
          if (recurrenceWeeks) recurrenceWeeks.hidden = val !== 'weeks';
          if (recurrenceMonths) recurrenceMonths.hidden = val !== 'months';
          
          // Update required attributes
          var hoursInput = recurrenceHours ? recurrenceHours.querySelector('input[name="hours-value"]') : null;
          var weekdayFirstRadio = recurrenceWeeks ? recurrenceWeeks.querySelector('input[name="weekday"]') : null;
          var monthdayFirstRadio = recurrenceMonths ? recurrenceMonths.querySelector('input[name="monthday"]') : null;
          
          // Remove required from all
          if (hoursInput) hoursInput.removeAttribute('required');
          if (weekdayFirstRadio) weekdayFirstRadio.removeAttribute('required');
          if (monthdayFirstRadio) monthdayFirstRadio.removeAttribute('required');
          
          // Add required to the active one (only need to set on one radio button per group)
          if (val === 'hours' && hoursInput) {
            hoursInput.setAttribute('required', 'required');
          } else if (val === 'weeks' && weekdayFirstRadio) {
            weekdayFirstRadio.setAttribute('required', 'required');
          } else if (val === 'months' && monthdayFirstRadio) {
            monthdayFirstRadio.setAttribute('required', 'required');
          }
          // Days doesn't need input, so no required needed
        });
      });
    }

    function updateTitle(type) {
      if (!titleEl) return;
      var typeName = type.charAt(0).toUpperCase() + type.slice(1);
      titleEl.textContent = 'Create ' + typeName + ' task';
    }

    function showDetailsStep() {
      if (typeStep) typeStep.hidden = true;
      if (detailsStep) detailsStep.hidden = false;
      // Show/hide fields based on type
      var selectedType = createForm ? createForm.querySelector('input[name="type"]:checked') : null;
      if (!selectedType) return;
      
      var typeValue = selectedType.value;
      updateTitle(typeValue);
      
      // Basic: show respawn, hide timeout
      // Easy/Medium/Difficult: show timeout, hide respawn
      if (respawnField) {
        respawnField.hidden = typeValue !== 'basic';
        // Remove required from recurrence radios when hidden
        if (recurrenceTypeRadios) {
          recurrenceTypeRadios.forEach(function(radio){
            if (typeValue !== 'basic') {
              radio.removeAttribute('required');
            } else {
              // For basic tasks, ensure at least one is required
              if (radio.value === 'hours') {
                radio.setAttribute('required', 'required');
              }
            }
          });
        }
      }
      if (timeoutField) {
        timeoutField.hidden = typeValue === 'basic';
      }
      if (timeoutValueInput) {
        if (typeValue === 'basic') {
          timeoutValueInput.removeAttribute('required');
          timeoutValueInput.removeAttribute('min');
          timeoutValueInput.removeAttribute('max');
          timeoutValueInput.value = '0';
        } else {
          timeoutValueInput.setAttribute('required', 'required');
          timeoutValueInput.setAttribute('min', '1');
          // Set max based on difficulty and current unit
          updateTimeoutMax(typeValue);
          if (!timeoutValueInput.value || timeoutValueInput.value === '0') {
            timeoutValueInput.value = '1';
          }
        }
      }
    }

    // Function to update timeout max based on difficulty and unit
    function updateTimeoutMax(difficulty) {
      if (!timeoutValueInput || !timeoutUnitRadios) return;
      var selectedUnit = 'hours';
      timeoutUnitRadios.forEach(function(radio) {
        if (radio.checked) selectedUnit = radio.value;
      });
      
      var maxValue = 0;
      if (difficulty === 'easy') {
        maxValue = selectedUnit === 'hours' ? 48 : 2; // 48 hours or 2 days
      } else if (difficulty === 'medium') {
        maxValue = selectedUnit === 'hours' ? 96 : 4; // 96 hours or 4 days
      } else if (difficulty === 'difficult') {
        maxValue = selectedUnit === 'hours' ? 168 : 7; // 168 hours or 7 days
      }
      
      if (maxValue > 0) {
        timeoutValueInput.setAttribute('max', String(maxValue));
        // If current value exceeds max, clamp it
        var currentValue = parseInt(timeoutValueInput.value, 10);
        if (currentValue > maxValue) {
          timeoutValueInput.value = String(maxValue);
        }
      }
    }

    function showTypeStep() {
      if (typeStep) typeStep.hidden = false;
      if (detailsStep) detailsStep.hidden = true;
      // Reset title when going back
      if (titleEl) titleEl.textContent = 'Create task';
      // Uncheck all radio buttons so user can select any type again
      if (typeRadios) {
        typeRadios.forEach(function(radio){
          radio.checked = false;
        });
      }
    }

    function resetCreateForm() {
      if (createForm) {
        createForm.reset();
        showTypeStep();
        if (titleEl) titleEl.textContent = 'Create task';
        // Hide all recurrence sub-fields
        if (recurrenceHours) recurrenceHours.hidden = true;
        if (recurrenceDays) recurrenceDays.hidden = true;
        if (recurrenceWeeks) recurrenceWeeks.hidden = true;
        if (recurrenceMonths) recurrenceMonths.hidden = true;
        // Remove required from recurrence radios since they're hidden
        if (recurrenceTypeRadios) {
          recurrenceTypeRadios.forEach(function(radio){
            radio.removeAttribute('required');
          });
        }
      }
    }

    function openCreate() {
      if (!createBackdrop) return;
      resetCreateForm();
      createBackdrop.hidden = false;
    }
    function closeCreate() {
      if (!createBackdrop) return;
      resetCreateForm();
      createBackdrop.hidden = true;
    }

    if (createBtn) createBtn.addEventListener('click', openCreate);
    if (createClose) createClose.addEventListener('click', closeCreate);
    if (backBtn) backBtn.addEventListener('click', showTypeStep);
    if (createBackdrop) {
      createBackdrop.addEventListener('click', function(e){ if (e.target === createBackdrop) closeCreate(); });
    }
    // Show details when type is selected
    if (typeRadios) {
      typeRadios.forEach(function(radio){
        radio.addEventListener('change', function(){
          if (radio.checked) {
            // Force update fields when type changes
            var typeValue = radio.value;
            updateTitle(typeValue);
            if (respawnField) {
              respawnField.hidden = typeValue !== 'basic';
              // Remove required from recurrence radios when hidden
              if (recurrenceTypeRadios) {
                recurrenceTypeRadios.forEach(function(r){
                  if (typeValue !== 'basic') {
                    r.removeAttribute('required');
                  } else {
                    // For basic tasks, ensure at least one is required
                    if (r.value === 'hours') {
                      r.setAttribute('required', 'required');
                    }
                  }
                });
              }
            }
            if (timeoutField) timeoutField.hidden = typeValue === 'basic';
            if (timeoutValueInput) {
              if (typeValue === 'basic') {
                timeoutValueInput.removeAttribute('required');
                timeoutValueInput.removeAttribute('min');
                timeoutValueInput.removeAttribute('max');
                timeoutValueInput.value = '0';
              } else {
                timeoutValueInput.setAttribute('required', 'required');
                timeoutValueInput.setAttribute('min', '1');
                // Set max based on difficulty and current unit
                updateTimeoutMax(typeValue);
                if (!timeoutValueInput.value || timeoutValueInput.value === '0') {
                  timeoutValueInput.value = '1';
                }
              }
            }
            showDetailsStep();
          }
        });
      });
    }

    // Update max when timeout unit changes
    if (timeoutUnitRadios) {
      timeoutUnitRadios.forEach(function(radio){
        radio.addEventListener('change', function(){
          if (this.checked && timeoutField && !timeoutField.hidden) {
            var selectedType = createForm ? createForm.querySelector('input[name="type"]:checked') : null;
            if (selectedType && selectedType.value !== 'basic') {
              updateTimeoutMax(selectedType.value);
            }
          }
        });
      });
    }

    if (createForm && tasksContainer) {
      createForm.addEventListener('submit', function(e){
        e.preventDefault();
        var data = new FormData(createForm);
        var text = String(data.get('text') || '').trim();
        var type = String(data.get('type') || 'basic');
        var respawn = parseInt(String(data.get('respawn') || '0'), 10);
        
        // Calculate timeout in seconds from hours/days
        var seconds = 0;
        if (type !== 'basic') {
          var timeoutUnit = String(data.get('timeout-unit') || 'hours');
          var timeoutValue = parseInt(String(data.get('timeout-value') || '0'), 10);
          if (timeoutUnit === 'hours') {
            seconds = timeoutValue * 3600; // hours to seconds
          } else if (timeoutUnit === 'days') {
            seconds = timeoutValue * 86400; // days to seconds
          }
        }
        
        if (!text) return;
        // For non-basic tasks, require timeout
        if (type !== 'basic' && (!seconds || seconds < 1)) return;

        // Map 'basic' to 'easy' behavior (delta 2)
        var difficulty = null;
        if (type === 'basic') difficulty = 'easy';
        else if (type === 'easy' || type === 'medium' || type === 'difficult') difficulty = type;
        
        // If basic: add directly to ongoing list (with recurrence info, no timeout/dot logic)
        if (type === 'basic') {
          // Parse recurrence info
          var recurrenceInfo = null;
          var recurrenceType = String(data.get('recurrence-type') || '').trim();
          if (recurrenceType) {
            recurrenceInfo = { type: recurrenceType };
            if (recurrenceType === 'hours') {
              var hoursValue = parseInt(String(data.get('hours-value') || '1'), 10);
              if (hoursValue > 0) recurrenceInfo.value = String(hoursValue);
            } else if (recurrenceType === 'days') {
              recurrenceInfo.value = '0:00'; // Always midnight
            } else if (recurrenceType === 'weeks') {
              var weekday = String(data.get('weekday') || '');
              if (weekday) recurrenceInfo.value = weekday;
            } else if (recurrenceType === 'months') {
              var monthday = String(data.get('monthday') || '');
              if (monthday) recurrenceInfo.value = monthday;
            }
          }
          // Keep the old respawnSeconds logic for backward compatibility (legacy base tasks)
          // For new tasks with recurrence, we'll still use respawnSeconds for now (will be replaced later)
          var legacyRespawn = null;
          if (!recurrenceInfo && respawn > 0) {
            legacyRespawn = respawn;
          }
          var card = createTaskCard(text, difficulty, legacyRespawn, recurrenceInfo);
          if (tasksList) { tasksList.appendChild(card); } else { tasksContainer.appendChild(card); }
          updateTasksEmptyState();
          closeCreate();
        } else {
          // Non-basic: add to the pool for that difficulty
          taskPools[difficulty].push({ text: text, seconds: seconds, difficulty: difficulty });
          // If chooser is open, update button states
          setTaskGroupButtonsState();
          closeCreate();
        }
      });
    }

    // Add selected task from modal into ongoing tasks
    var modalBody = document.querySelector('.modal-body');
    if (modalBody && tasksContainer) {
      modalBody.addEventListener('click', function(e){
        var target = e.target;
        if (!(target instanceof Element)) return;
        if (target.classList.contains('group-task')) {
          var labelBtn = target.textContent || 'Task';
          var difficulty = null;
          var textBtn = labelBtn.toLowerCase();
          if (textBtn.indexOf('easy') !== -1) difficulty = 'easy';
          else if (textBtn.indexOf('medium') !== -1) difficulty = 'medium';
          else if (textBtn.indexOf('difficult') !== -1) difficulty = 'difficult';

          // Pull next task from the selected pool randomly; if empty, do nothing
          var pool = taskPools[difficulty];
          if (!pool || pool.length === 0) { closeModal(); return; }
          // Pick a random task from the pool
          var randomIndex = Math.floor(Math.random() * pool.length);
          var taskDef = pool.splice(randomIndex, 1)[0];

          var card = createTaskCard(taskDef.text, taskDef.difficulty, null);

          // Insert into the scrollable list container
          if (tasksList) {
            tasksList.appendChild(card);
          } else {
            tasksContainer.appendChild(card);
          }
          updateTasksEmptyState();

          // Update button states after consuming from pool
          setTaskGroupButtonsState();
          closeModal();

          // Start failure timer for chosen task using its configured seconds
          var seconds = taskDef.seconds;
          var dotsContainer = balloonEl ? balloonEl.querySelector('.balloon-dots') : null;
          var remaining = seconds;
          // Attach countdown badge to timer container on right side
          var timerContainer = card.querySelector('.task-timer-container');
          if (timerContainer) {
            var timer = document.createElement('span');
            timer.className = 'task-timer';
            timer.setAttribute('aria-hidden', 'true');
            var fmt = function(s){
              var days = Math.floor(s / 86400);
              var hours = Math.floor((s % 86400) / 3600);
              var minutes = Math.floor((s % 3600) / 60);
              var parts = [];
              if (days > 0) parts.push(days + 'd');
              parts.push(hours + 'h');
              parts.push(minutes + 'm');
              return parts.join(' ');
            };
            timer.textContent = fmt(remaining);
            timerContainer.appendChild(timer);
            var iid = setInterval(function(){
              remaining -= 1;
              if (remaining >= 0) timer.textContent = fmt(remaining);
              if (remaining <= 0) { clearInterval(iid); allIntervalIds.delete(iid); taskIntervals.delete(card); }
            }, 1000);
            taskIntervals.set(card, iid);
            allIntervalIds.add(iid);
          }
          var tid = setTimeout(function(){
            if (card.isConnected) {
              card.remove();
              updateTasksEmptyState();
              if (dotsContainer) {
                var sandbag = document.createElement('img');
                sandbag.className = 'balloon-sandbag';
                sandbag.src = './assets/graphics/Sandbag.svg';
                sandbag.alt = ''; // Decorative, no alt text needed
                sandbag.setAttribute('aria-hidden', 'true');
                sandbag.dataset.label = label;
                if (difficulty) sandbag.dataset.difficulty = difficulty;
                dotsContainer.appendChild(sandbag);
              }
              balloonDotCount += 1;
            }
          }, seconds * 1000);
          taskTimeouts.set(card, tid);
          allTimeoutIds.add(tid);
        }
      });
    }

    // Missed tasks modal - shows list of all missed tasks
    var missedBackdrop = document.querySelector('[data-missed-backdrop]');
    var missedCloseBtn = document.querySelector('[data-missed-close]');
    var missedTasksList = document.querySelector('[data-missed-tasks-list]');
    
    // Map to track sandbags and their corresponding task data
    var sandbagTaskMap = new Map(); // Map<sandbagElement, taskData>

    function openMissedTasksModal() {
      if (!missedTasksList || !missedBackdrop) return;
      
      // Clear existing list
      missedTasksList.innerHTML = '';
      
      // Get all sandbags (and legacy dots)
      var balloonDotsContainer = document.querySelector('.balloon-box .balloon-dots');
      if (!balloonDotsContainer) {
        if (missedBackdrop) missedBackdrop.hidden = false;
        return;
      }
      
      var sandbags = balloonDotsContainer.querySelectorAll('.balloon-sandbag, .balloon-dot');
      if (sandbags.length === 0) {
        // No missed tasks
        var emptyMsg = document.createElement('p');
        emptyMsg.textContent = 'No missed tasks';
        emptyMsg.style.textAlign = 'center';
        emptyMsg.style.color = 'var(--muted, #6b7686)';
        emptyMsg.style.padding = '20px';
        missedTasksList.appendChild(emptyMsg);
      } else {
        // Create a task card for each sandbag
        sandbags.forEach(function(sandbag) {
          var taskLabel = sandbag.dataset.label || 'Task';
          var taskDifficulty = sandbag.dataset.difficulty || '';
          
          // Create a task card button
          var taskCard = document.createElement('button');
          taskCard.className = 'missed-task-card';
          taskCard.type = 'button';
          
          // Link to sandbag using its existing ID
          if (sandbag.dataset.sandbagId) {
            taskCard.dataset.sandbagId = sandbag.dataset.sandbagId;
          } else {
            // Fallback: assign ID if somehow missing
            var sandbagId = 'sandbag-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
            sandbag.dataset.sandbagId = sandbagId;
            taskCard.dataset.sandbagId = sandbagId;
          }
          
          var taskText = document.createElement('div');
          taskText.className = 'missed-task-text';
          taskText.textContent = taskLabel;
          
          taskCard.appendChild(taskText);
          
          // Store task data for detail view
          taskCard.dataset.fullText = taskLabel;
          if (taskDifficulty) taskCard.dataset.difficulty = taskDifficulty;
          
          // Click handler: open task detail modal
          taskCard.addEventListener('click', function() {
            closeMissedModal();
            openTaskDetail(taskCard);
          });
          
          missedTasksList.appendChild(taskCard);
        });
      }
      
      if (missedBackdrop) missedBackdrop.hidden = false;
    }
    
    function closeMissedModal() {
      if (missedBackdrop) missedBackdrop.hidden = true;
    }
    
    if (missedCloseBtn) missedCloseBtn.addEventListener('click', closeMissedModal);
    if (missedBackdrop) {
      missedBackdrop.addEventListener('click', function(e){ if (e.target === missedBackdrop) closeMissedModal(); });
    }

    // Click on any sandbag to open missed tasks list
    var balloonDotsContainer = document.querySelector('.balloon-box .balloon-dots');
    if (balloonDotsContainer) {
      balloonDotsContainer.addEventListener('click', function(e){
        var target = e.target;
        if (!(target instanceof Element)) return;
        if (target.classList.contains('balloon-dot') || target.classList.contains('balloon-sandbag')) {
          openMissedTasksModal();
        }
      });
    }

    // Initialize existing task cards from HTML
    function initExistingTaskCards() {
    var existingCards = document.querySelectorAll('.task-card');
    existingCards.forEach(function(card) {
      var titleEl = card.querySelector('.task-title');
      if (titleEl && !card.dataset.fullText) {
        // Extract text - get the full text content
        var fullText = titleEl.textContent.trim();
        // Remove any badge text if present (they're usually in spans)
        var badgeEl = titleEl.querySelector('.task-badge');
        if (badgeEl) {
          fullText = fullText.replace(badgeEl.textContent, '').trim();
        }
        
        // For demo task, use the full text
        if (card.dataset.taskId === 'demo') {
          fullText = 'Complete this task and watch the balloon rise!';
        }
        
        card.dataset.fullText = fullText;
        
        // Truncate display text if needed
        if (fullText.length > 13) {
          var truncated = fullText.substring(0, 13) + '...';
          // Update the first text node
          titleEl.childNodes.forEach(function(node) {
            if (node.nodeType === 3) { // Text node
              node.textContent = truncated;
            }
          });
        }
        
        // Add timer container if not present
        if (!card.querySelector('.task-timer-container')) {
          var timerContainer = document.createElement('div');
          timerContainer.className = 'task-timer-container';
          card.appendChild(timerContainer);
        }
        
        // Hide the complete button (it's handled in popup now)
        var btn = card.querySelector('.task-complete-btn');
        if (btn) {
          btn.style.display = 'none';
        }
        
        // Initialize timeout timer if this is a timed task (has timeout-seconds attribute)
        var timeoutSeconds = card.dataset.timeoutSeconds ? parseInt(card.dataset.timeoutSeconds, 10) : null;
        if (timeoutSeconds && timeoutSeconds > 0) {
          var timerContainer = card.querySelector('.task-timer-container');
          var dotsContainer = document.querySelector('.balloon-box .balloon-dots');
          var remaining = timeoutSeconds;
          
          if (timerContainer) {
            var timer = document.createElement('span');
            timer.className = 'task-timer';
            timer.setAttribute('aria-hidden', 'true');
            var fmt = function(s){
              var days = Math.floor(s / 86400);
              var hours = Math.floor((s % 86400) / 3600);
              var minutes = Math.floor((s % 3600) / 60);
              var parts = [];
              if (days > 0) parts.push(days + 'd');
              parts.push(hours + 'h');
              parts.push(minutes + 'm');
              return parts.join(' ');
            };
            timer.textContent = fmt(remaining);
            timerContainer.appendChild(timer);
            var iid = setInterval(function(){
              remaining -= 1;
              if (remaining >= 0) timer.textContent = fmt(remaining);
              if (remaining <= 0) { clearInterval(iid); allIntervalIds.delete(iid); taskIntervals.delete(card); }
            }, 1000);
            taskIntervals.set(card, iid);
            allIntervalIds.add(iid);
          }
          
          // Set timeout to add dot and remove card
          var fullText = card.dataset.fullText || fullText;
          var difficulty = card.dataset.difficulty || null;
          var tid = setTimeout(function(){
            if (card.isConnected) {
              card.remove();
              updateTasksEmptyState();
              if (dotsContainer) {
                var sandbag = document.createElement('img');
                sandbag.className = 'balloon-sandbag';
                sandbag.src = './assets/graphics/Sandbag.svg';
                sandbag.alt = ''; // Decorative, no alt text needed
                sandbag.setAttribute('aria-hidden', 'true');
                sandbag.dataset.label = fullText;
                if (difficulty) sandbag.dataset.difficulty = difficulty;
                // Assign unique ID for linking with missed task cards
                sandbag.dataset.sandbagId = 'sandbag-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
                dotsContainer.appendChild(sandbag);
              }
              balloonDotCount += 1;
            }
          }, timeoutSeconds * 1000);
          taskTimeouts.set(card, tid);
          allTimeoutIds.add(tid);
        }
      }
    });
    }
    
    // Initialize existing task cards after all setup is done
    initExistingTaskCards();
    
    // Update empty state after initialization
    updateTasksEmptyState();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady, { once: true });
  } else {
    onReady();
  }
})();


