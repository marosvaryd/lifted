// Minimal boot script for mobile-first app scaffold
(() => {
  function onReady() {
    // Apply configurable globals if present
    try {
      var rootStyle = document.documentElement.style;
      // Balloon size is now fixed at 96px for 1080px phone, config ignored
      // if (window.AppConfig && window.AppConfig.balloon) {
      //   var cfg = window.AppConfig.balloon;
      //   if (cfg.width) rootStyle.setProperty('--balloon-width', String(cfg.width));
      //   if (cfg.aspectRatio) rootStyle.setProperty('--balloon-aspect', String(cfg.aspectRatio));
      //   if (typeof cfg.scale === 'number') {
      //     rootStyle.setProperty('--balloon-scale', String(cfg.scale));
      //   }
      // }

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
      // Obstacle takes 16 hours to travel 333px on a 360px CSS width screen
      // Background speeds are relative: BG1 slower than obstacle, BG2 slower, BG3 slowest
      var SCREEN_WIDTH = 360; // Fixed CSS pixels (360px, not physical 1080px)
      var hours16 = 16 * 60 * 60 * 1000; // 16 hours in milliseconds
      // Base obstacle duration for one artboard width (470px scaled)
      var baseObstacleDuration = Math.round(hours16 * (bgWidth / 333));
      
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
      
      // Try to load saved background offsets, otherwise generate random ones
      var savedBgOffsets = null;
      try {
        var savedOffsets = localStorage.getItem('lifted-bg-offsets');
        if (savedOffsets) {
          savedBgOffsets = JSON.parse(savedOffsets);
        }
      } catch (e) {
        // Ignore errors, will generate new offsets
      }
      
      var offset1, offset2, offset3;
      if (savedBgOffsets && savedBgOffsets.offset1 !== undefined) {
        offset1 = savedBgOffsets.offset1;
        offset2 = savedBgOffsets.offset2;
        offset3 = savedBgOffsets.offset3;
      } else {
        offset1 = -Math.random() * bgWidth * 0.9;
        offset2 = -Math.random() * bgWidth * 0.9;
        offset3 = -Math.random() * bgWidth * 0.9;
        // Save the offsets for future loads
        try {
          localStorage.setItem('lifted-bg-offsets', JSON.stringify({
            offset1: offset1,
            offset2: offset2,
            offset3: offset3
          }));
        } catch (e) {
          // Ignore storage errors
        }
      }
      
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
    var heightLinesContainer = document.querySelector('[data-height-lines]');
    var heightLinesVisible = false;
    var currentBalloonLine = 11; // 1 (top) .. 20 (bottom) - starts at 11 for altitude 10
    var descentTimer = null;
    var isGameOver = false;
    var balloonDotCount = 0;
    var balloonFloatStartTime = performance.now();
    var balloonAnimationOffset = 0; // Visual offset during task completion animation
    var taskTimeouts = new WeakMap();
    var allTimeoutIds = new Set();
    var taskIntervals = new WeakMap();
    var allIntervalIds = new Set();
    var baseRespawnTimeoutIds = new Set();
    
    // LocalStorage persistence
    var STORAGE_KEY = 'lifted-game-state';
    
    // Map to track task cards and their saved timeout data
    var taskCardData = new WeakMap();
    
    function saveGameState() {
      try {
        // Collect all ongoing tasks with their remaining time
        var ongoingTasks = [];
        if (tasksList) {
          var cards = tasksList.querySelectorAll('.task-card');
          cards.forEach(function(card) {
            var data = taskCardData.get(card);
            if (data) {
              var now = Date.now();
              var elapsed = now - data.startTime;
              var remainingSeconds = Math.max(0, Math.round(data.timeoutSeconds - (elapsed / 1000)));
              
              ongoingTasks.push({
                text: card.dataset.fullText || '',
                difficulty: card.dataset.difficulty || null,
                timeoutSeconds: data.timeoutSeconds,
                remainingSeconds: remainingSeconds,
                respawnSeconds: card.dataset.respawnSeconds ? parseInt(card.dataset.respawnSeconds, 10) : null,
                recurrence: card.dataset.recurrence || null,
                isBase: card.dataset.base === 'true'
              });
            } else {
              // Task without timeout (basic task with recurrence)
              ongoingTasks.push({
                text: card.dataset.fullText || '',
                difficulty: card.dataset.difficulty || null,
                timeoutSeconds: null,
                remainingSeconds: null,
                respawnSeconds: card.dataset.respawnSeconds ? parseInt(card.dataset.respawnSeconds, 10) : null,
                recurrence: card.dataset.recurrence || null,
                isBase: card.dataset.base === 'true'
              });
            }
          });
        }
        
        // Collect all sandbags
        var sandbags = [];
        var dotsContainer = balloonEl ? balloonEl.querySelector('.balloon-dots') : null;
        if (dotsContainer) {
          var sandbagEls = dotsContainer.querySelectorAll('.balloon-sandbag, .balloon-dot');
          sandbagEls.forEach(function(sandbag) {
            sandbags.push({
              label: sandbag.dataset.label || '',
              difficulty: sandbag.dataset.difficulty || '',
              id: sandbag.dataset.sandbagId || ''
            });
          });
        }
        
        // Get obstacle spawn time if available
        var nextObstacleSpawnTime = null;
        if (obstacleSpawnState && obstacleSpawnState.getNextSpawnTime) {
          nextObstacleSpawnTime = obstacleSpawnState.getNextSpawnTime();
        }
        
        // Get current obstacles on screen
        var currentObstacles = [];
        var now = Date.now();
        if (obstacleSpawnState && obstacleSpawnState.getCurrentObstacles) {
          try {
            var obstacles = obstacleSpawnState.getCurrentObstacles();
            if (obstacles && obstacles.length > 0) {
              obstacles.forEach(function(obstacle) {
                if (obstacle && obstacle.parentNode && obstacle.isConnected) {
                  try {
                    // Get arrival time from obstacle dataset
                    var arrivalTime = obstacle.dataset.arrivalTime ? parseInt(obstacle.dataset.arrivalTime, 10) : null;
                    
                    // Skip obstacles that have already passed (arrived)
                    if (!arrivalTime || arrivalTime <= now) {
                      return; // Don't save obstacles that have already passed
                    }
                    
                    // Get height and width
                    var height = parseFloat(obstacle.style.height) || 0;
                    var width = parseFloat(obstacle.style.width) || 0;
                    
                    // Get height in game units (saved on obstacle)
                    var heightGameUnits = obstacle.dataset.heightGameUnits ? parseInt(obstacle.dataset.heightGameUnits, 10) : null;
                    if (!heightGameUnits) {
                      // Fallback: calculate from pixel height
                      var topHalfHeight = document.querySelector('.top-half').clientHeight;
                      heightGameUnits = Math.round((height / topHalfHeight) * 20);
                    }
                    
                    if (heightGameUnits > 0 && width > 0 && arrivalTime > now) {
                      currentObstacles.push({
                        arrivalTime: arrivalTime,
                        height: heightGameUnits, // Save in game units
                        width: width
                      });
                    }
                  } catch (e) {
                    console.warn('Error saving obstacle data:', e);
                  }
                }
              });
            }
          } catch (e) {
            console.warn('Error getting current obstacles:', e);
          }
        }
        
        // Check if demo task has been completed (check localStorage)
        var demoTaskDone = localStorage.getItem('lifted-demo-task-done') === 'true';
        
        var gameState = {
          version: 1,
          timestamp: Date.now(),
          currentBalloonLine: currentBalloonLine,
          balloonDotCount: balloonDotCount,
          isGameOver: isGameOver,
          taskPools: taskPools,
          ongoingTasks: ongoingTasks,
          sandbags: sandbags,
          nextObstacleSpawnTime: nextObstacleSpawnTime,
          currentObstacles: currentObstacles,
          demoTaskDone: demoTaskDone
        };
        
        localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
      } catch (e) {
        console.warn('Failed to save game state:', e);
      }
    }
    
    function loadGameState() {
      try {
        var saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) return null;
        
        var gameState = JSON.parse(saved);
        if (!gameState || !gameState.version) return null;
        
        // Calculate elapsed time since last save
        var elapsed = Date.now() - gameState.timestamp;
        var elapsedHours = elapsed / (60 * 60 * 1000);
        
        // Advance balloon position based on elapsed time
        var hours24 = 24 * 60 * 60 * 1000;
        var baseRate = 4 / hours24; // 4 lines per 24 hours
        var sandbagPenalty = (gameState.balloonDotCount || 0) * (1 / hours24);
        var totalRate = baseRate + sandbagPenalty;
        var lineAdvancement = elapsed * totalRate;
        
        var newBalloonLine = (gameState.currentBalloonLine || 10) + lineAdvancement;
        newBalloonLine = clampLine(newBalloonLine);
        
        // If balloon reached ground, game is over
        if (newBalloonLine >= 20) {
          gameState.isGameOver = true;
          newBalloonLine = 20;
        }
        
        // Adjust nextObstacleSpawnTime for elapsed time
        var adjustedNextSpawnTime = null;
        if (gameState.nextObstacleSpawnTime) {
          // nextObstacleSpawnTime was an absolute timestamp when saved
          // Adjust it by elapsed time: if it was X seconds in the future from save time,
          // it should still be X seconds in the future from now (unless it's already past)
          adjustedNextSpawnTime = gameState.nextObstacleSpawnTime + elapsed;
          // If it's in the past, set to now (spawn immediately)
          if (adjustedNextSpawnTime < Date.now()) {
            adjustedNextSpawnTime = Date.now();
          }
        }
        
        return {
          currentBalloonLine: newBalloonLine,
          balloonDotCount: gameState.balloonDotCount || 0,
          isGameOver: gameState.isGameOver || false,
          taskPools: gameState.taskPools || { easy: [], medium: [], difficult: [] },
          ongoingTasks: gameState.ongoingTasks || [],
          sandbags: gameState.sandbags || [],
          nextObstacleSpawnTime: adjustedNextSpawnTime,
          currentObstacles: gameState.currentObstacles || [],
          demoTaskDone: gameState.demoTaskDone || false,
          elapsedMs: elapsed
        };
      } catch (e) {
        console.warn('Failed to load game state:', e);
        return null;
      }
    }

    function clampLine(line) {
      if (line < 1) return 1;
      if (line > 20) return 20;
      return line;
    }

    // Cache balloon size to avoid recalculating every frame
    // Use viewport-based sizing (original size)
    function updateBalloonSize() {
      if (!balloonEl) return;
      // Balloon size is set via CSS (clamp(96px, 36vw, 220px) width, 3:4 aspect ratio)
      // No need to set size in JavaScript - CSS handles it
    }
    
    function updateBalloonPosition() {
      if (!balloonEl) return;
      var topHalf = document.querySelector('.top-half');
      if (!topHalf) return;
      var containerHeight = topHalf.clientHeight;

      // Altitude: ground (0) when line==20; top (20) when line==1
      // Use visual line (currentBalloonLine + animation offset) for positioning
      var visualLine = currentBalloonLine + balloonAnimationOffset;
      var altitude = (visualLine >= 20) ? 0 : (21 - visualLine);
      if (altitude < 0) altitude = 0; if (altitude > 20) altitude = 20;

      // Map altitude to bottom position (bottom of balloon represents altitude)
      // Height 0 = bottom of container, Height 20 = 10% from top
      // Position from top: containerHeight - (altitude / 20 * containerHeight * 0.9)
      var bottomY = containerHeight - (altitude / 20 * containerHeight * 0.9);
      
      // Get actual balloon height for positioning
      var balloonActualHeight = balloonEl.offsetHeight || 0;
      
      // Position balloon so its bottom is at bottomY
      // Using bottom positioning: bottom = containerHeight - bottomY
      var balloonBottom = containerHeight - bottomY;

      // Add subtle floating movement (gentle up and down bob)
      // Use performance.now() for smoother animation timing
      var floatSpeed = 0.0008; // Speed of floating (radians per ms)
      var floatAmplitude = 4; // Maximum vertical movement in pixels
      var elapsed = performance.now() - balloonFloatStartTime;
      var floatOffset = Math.sin(elapsed * floatSpeed) * floatAmplitude;

      // Position balloon base from bottom, apply floating via transform for smoothness
      balloonEl.style.bottom = balloonBottom + 'px';
      balloonEl.style.transform = 'translateY(' + (-floatOffset) + 'px)'; // Negative to move up when sin is positive
      
      if (altitudeEl) altitudeEl.textContent = String(Math.round(altitude));
    }
    
    // Create height reference lines (0-20)
    function createHeightLines() {
      if (!heightLinesContainer) return;
      var topHalfEl = document.querySelector('.top-half');
      if (!topHalfEl) return;
      
      heightLinesContainer.innerHTML = '';
      var containerHeight = topHalfEl.clientHeight;
      
      // Create lines for heights 0-20
      // Height 0 = bottom of container (ground), Height 20 = at 10% from top (where 18 was)
      // This makes heights denser - height 20 is at the position where 18 was before
      // Height 20 should be at: containerHeight - (18/20 * containerHeight) = containerHeight * 0.1 from top
      // So the range 0-20 maps to containerHeight * 0.9 pixels
      for (var i = 0; i <= 20; i++) {
        var line = document.createElement('div');
        line.className = 'height-reference-line';
        
        // Calculate Y position from top: height 0 = bottom, height 20 = 10% from top
        // Position from top: containerHeight - (i / 20 * containerHeight * 0.9)
        // This compresses the heights so 20 is where 18 was
        var yPosition = containerHeight - (i / 20 * containerHeight * 0.9);
        
        line.style.top = yPosition + 'px';
        heightLinesContainer.appendChild(line);
        
        // Add label
        var label = document.createElement('span');
        label.className = 'height-reference-label';
        label.textContent = String(i);
        label.style.top = yPosition + 'px';
        heightLinesContainer.appendChild(label);
      }
    }
    
    // Toggle height lines visibility
    function toggleHeightLines() {
      heightLinesVisible = !heightLinesVisible;
      if (heightLinesContainer) {
        heightLinesContainer.hidden = !heightLinesVisible;
        heightLinesContainer.setAttribute('aria-hidden', !heightLinesVisible);
      }
      // Toggle centerline visibility
      var centerline = document.querySelector('[data-centerline]');
      if (centerline) {
        centerline.hidden = !heightLinesVisible;
        centerline.setAttribute('aria-hidden', !heightLinesVisible);
      }
      // Update lines position when toggled
      if (heightLinesVisible) {
        createHeightLines();
      }
    }
    
    // Add click handler to altitude indicator
    if (altitudeEl) {
      altitudeEl.addEventListener('click', toggleHeightLines);
    }
    
    // Update height lines on window resize
    var resizeTimeout;
    window.addEventListener('resize', function() {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(function() {
        if (heightLinesVisible) {
          createHeightLines();
        }
      }, 100);
    });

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
      // Clear tasks list
      var tl = document.querySelector('.tasks-list');
      if (tl) {
        tl.innerHTML = '';
      }
      
      // Stop current descent and restart
      if (descentTimer) {
        clearInterval(descentTimer);
        descentTimer = null;
      }
      
      // Reset to defaults
      isGameOver = false;
      currentBalloonLine = 11; // Altitude 10
      balloonDotCount = 0;
      
      // Recreate demo task only if it hasn't been completed
      // First clear any existing demo task from HTML
      if (tl) {
        var existingDemo = tl.querySelector('[data-task-id="demo"]');
        if (existingDemo) {
          existingDemo.remove();
        }
      }
      
      var demoTaskDone = localStorage.getItem('lifted-demo-task-done') === 'true';
      if (tl && !demoTaskDone) {
        var demoCard = createTaskCard('Complete this task and watch the balloon rise!', 'easy', null, null);
        demoCard.dataset.taskId = 'demo';
        demoCard.dataset.timeoutSeconds = '3600';
        tl.appendChild(demoCard);
        
        // Initialize the demo task with timeout timer
        var timeoutSeconds = 3600;
        var remaining = timeoutSeconds;
        var dotsContainer = balloonEl ? balloonEl.querySelector('.balloon-dots') : null;
        
        var timerContainer = demoCard.querySelector('.task-timer-container');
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
        
        // Track task data for persistence
        taskCardData.set(demoCard, {
          startTime: Date.now(),
          timeoutSeconds: timeoutSeconds
        });
        
        var iid = setInterval(function(){
          remaining -= 1;
          if (remaining >= 0) timer.textContent = fmt(remaining);
          if (remaining <= 0) { clearInterval(iid); allIntervalIds.delete(iid); taskIntervals.delete(demoCard); }
        }, 1000);
        taskIntervals.set(demoCard, iid);
        allIntervalIds.add(iid);
        
        // Set timeout to add sandbag and remove card
        var fullText = 'Complete this task and watch the balloon rise!';
        var difficulty = 'easy';
        var tid = setTimeout(function(){
          if (demoCard.isConnected) {
            // Mark demo task as done when it times out
            localStorage.setItem('lifted-demo-task-done', 'true');
            demoCard.remove();
            if (dotsContainer) {
              var sandbag = document.createElement('img');
              sandbag.className = 'balloon-sandbag';
              sandbag.src = './assets/graphics/Sandbag.svg';
              sandbag.alt = '';
              sandbag.setAttribute('aria-hidden', 'true');
              sandbag.dataset.label = fullText;
              if (difficulty) sandbag.dataset.difficulty = difficulty;
              sandbag.dataset.sandbagId = 'sandbag-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
              dotsContainer.appendChild(sandbag);
            }
            balloonDotCount += 1;
            saveGameState();
          }
        }, timeoutSeconds * 1000);
        taskTimeouts.set(demoCard, tid);
        allTimeoutIds.add(tid);
      }
      
      updateBalloonPosition();
      var overlay = document.querySelector('[data-game-over]');
      if (overlay) overlay.hidden = true;
      
      // Restart obstacle spawning
      if (obstacleSpawnState) {
        obstacleSpawnState.start();
      }
      
      restartDescent();
      saveGameState();
    }
    
    // Function to restore game state on load
    function restoreGameState(savedState) {
      if (!savedState) return false;
      
      // Restore basic state
      currentBalloonLine = savedState.currentBalloonLine || 10;
      balloonDotCount = savedState.balloonDotCount || 0;
      isGameOver = savedState.isGameOver || false;
      taskPools = savedState.taskPools || { easy: [], medium: [], difficult: [] };
      
      // Restore sandbags
      var dotsContainer = balloonEl ? balloonEl.querySelector('.balloon-dots') : null;
      if (dotsContainer && savedState.sandbags) {
        savedState.sandbags.forEach(function(sandbagData) {
          var sandbag = document.createElement('img');
          sandbag.className = 'balloon-sandbag';
          sandbag.src = './assets/graphics/Sandbag.svg';
          sandbag.alt = '';
          sandbag.setAttribute('aria-hidden', 'true');
          sandbag.dataset.label = sandbagData.label || '';
          if (sandbagData.difficulty) sandbag.dataset.difficulty = sandbagData.difficulty;
          sandbag.dataset.sandbagId = sandbagData.id || ('sandbag-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9));
          dotsContainer.appendChild(sandbag);
        });
      }
      
      // Restore ongoing tasks
      var tl = document.querySelector('.tasks-list');
      if (tl) {
        // Clear any existing tasks from HTML (including demo task)
        tl.innerHTML = '';
        
        if (savedState.ongoingTasks) {
          // Check if demo task is done
          var demoTaskDone = savedState.demoTaskDone || localStorage.getItem('lifted-demo-task-done') === 'true';
          
          savedState.ongoingTasks.forEach(function(taskData) {
          // Skip tasks without text (empty tasks)
          if (!taskData.text || taskData.text.trim() === '') {
            return;
          }
          
          // Skip demo task if it's already done
          if (taskData.text === 'Complete this task and watch the balloon rise!' && demoTaskDone) {
            return;
          }
          
          var elapsedSeconds = savedState.elapsedMs ? Math.floor(savedState.elapsedMs / 1000) : 0;
          
          // Calculate remaining time after elapsed time
          var remainingSeconds = taskData.timeoutSeconds !== null && taskData.timeoutSeconds !== undefined
            ? Math.max(0, (taskData.remainingSeconds || taskData.timeoutSeconds) - elapsedSeconds)
            : null;
          
          // Parse recurrence info
          var recurrenceInfo = null;
          if (taskData.recurrence) {
            try {
              recurrenceInfo = JSON.parse(taskData.recurrence);
            } catch (e) {
              recurrenceInfo = null;
            }
          }
          
          var card = createTaskCard(taskData.text, taskData.difficulty, taskData.respawnSeconds, recurrenceInfo);
          if (taskData.isBase) card.dataset.base = 'true';
          if (taskData.respawnSeconds) card.dataset.respawnSeconds = String(taskData.respawnSeconds);
          tl.appendChild(card);
          
          // If task has timeout, set up timer
          if (remainingSeconds !== null && remainingSeconds > 0) {
            var timerContainer = card.querySelector('.task-timer-container');
            var remaining = remainingSeconds;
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
            var timer = document.createElement('span');
            timer.className = 'task-timer';
            timer.setAttribute('aria-hidden', 'true');
            timer.textContent = fmt(remaining);
            timerContainer.appendChild(timer);
            
            // Track task data for persistence
            taskCardData.set(card, {
              startTime: Date.now() - (savedState.elapsedMs || 0),
              timeoutSeconds: taskData.timeoutSeconds
            });
            
            var iid = setInterval(function(){
              remaining -= 1;
              if (remaining >= 0) timer.textContent = fmt(remaining);
              if (remaining <= 0) { clearInterval(iid); allIntervalIds.delete(iid); taskIntervals.delete(card); }
            }, 1000);
            taskIntervals.set(card, iid);
            allIntervalIds.add(iid);
            
            // Set timeout to add sandbag
            var dotsContainer = balloonEl ? balloonEl.querySelector('.balloon-dots') : null;
            var tid = setTimeout(function(){
              if (card.isConnected) {
                card.remove();
                updateTasksEmptyState();
                if (dotsContainer) {
                  var sandbag = document.createElement('img');
                  sandbag.className = 'balloon-sandbag';
                  sandbag.src = './assets/graphics/Sandbag.svg';
                  sandbag.alt = '';
                  sandbag.setAttribute('aria-hidden', 'true');
                  sandbag.dataset.label = taskData.text;
                  if (taskData.difficulty) sandbag.dataset.difficulty = taskData.difficulty;
                  sandbag.dataset.sandbagId = 'sandbag-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
                  dotsContainer.appendChild(sandbag);
                }
                balloonDotCount += 1;
                saveGameState();
              }
            }, remainingSeconds * 1000);
            taskTimeouts.set(card, tid);
            allTimeoutIds.add(tid);
          } else if (remainingSeconds === 0 || (taskData.timeoutSeconds !== null && remainingSeconds === null)) {
            // Task should have already timed out - add sandbag immediately
            var dotsContainer = balloonEl ? balloonEl.querySelector('.balloon-dots') : null;
            if (dotsContainer) {
              var sandbag = document.createElement('img');
              sandbag.className = 'balloon-sandbag';
              sandbag.src = './assets/graphics/Sandbag.svg';
              sandbag.alt = '';
              sandbag.setAttribute('aria-hidden', 'true');
              sandbag.dataset.label = taskData.text;
              if (taskData.difficulty) sandbag.dataset.difficulty = taskData.difficulty;
              sandbag.dataset.sandbagId = 'sandbag-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
              dotsContainer.appendChild(sandbag);
            }
            balloonDotCount += 1;
            card.remove();
          }
        });
        }
      }
      
      // Also check if demo task is done and remove it from HTML if present
      // (Already cleared above, but double-check for safety)
      var demoTaskDone = savedState.demoTaskDone || localStorage.getItem('lifted-demo-task-done') === 'true';
      if (demoTaskDone && tl) {
        var htmlDemoTask = tl.querySelector('[data-task-id="demo"]');
        if (htmlDemoTask) {
          htmlDemoTask.remove();
        }
      }
      
      updateTasksEmptyState();
      updateBalloonPosition();
      
      // Show game over overlay if needed
      if (isGameOver) {
        var overlay = document.querySelector('[data-game-over]');
        if (overlay) overlay.hidden = false;
        if (obstacleSpawnState) {
          obstacleSpawnState.stop();
        }
      } else {
        // Restart obstacle spawning
        if (obstacleSpawnState) {
          // First restore any obstacles that were on screen (before resuming spawn schedule)
          if (savedState.currentObstacles && Array.isArray(savedState.currentObstacles) && savedState.currentObstacles.length > 0) {
            if (obstacleSpawnState.restoreObstacles) {
              obstacleSpawnState.restoreObstacles(savedState.currentObstacles, savedState.elapsedMs || 0);
            }
          }
          
          // If we have a saved spawn time, resume instead of starting fresh
          if (savedState.nextObstacleSpawnTime && obstacleSpawnState.resume) {
            obstacleSpawnState.resume(savedState.nextObstacleSpawnTime);
          } else {
            obstacleSpawnState.start();
          }
        }
        restartDescent();
      }
      
      return true;
    }

    // Save game state periodically (every 30 seconds)
    setInterval(function() {
      if (!isGameOver) {
        saveGameState();
      }
    }, 30000);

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
      // Spawning intervals: minimum 4 hours, random additional up to 10 hours
      var minIntervalHours = 4; // Minimum 4 hours between obstacles
      var minIntervalMs = minIntervalHours * 60 * 60 * 1000;
      var maxAdditionalHours = 6; // Up to 6 additional hours randomly (4 + 6 = 10 max)
      var maxAdditionalMs = maxAdditionalHours * 60 * 60 * 1000;
      var isRunning = false;
      
      function createObstacle(arrivalTime, savedHeight, savedWidth) {
        // arrivalTime: timestamp when obstacle will reach balloon's horizontal position
        // If undefined, calculate from current spawn time
        // savedHeight, savedWidth: optional saved dimensions
        var obstacle = document.createElement('div');
        obstacle.className = 'ground-obstacle';

        // Use saved dimensions if provided, otherwise random size in game units
        var heightGameUnits, width;
        var heightPx;
        if (savedHeight && savedWidth) {
          // Saved dimensions are in game units
          heightGameUnits = savedHeight;
          width = savedWidth;
        } else {
          // Generate random height in game units (1-10)
          // 4-8 more probable, below 4 and above 8 less probable
          var rand = Math.random();
          if (rand < 0.6) {
            // 60% chance: 4-8 (more probable)
            heightGameUnits = Math.floor(4 + Math.random() * 5); // 4, 5, 6, 7, or 8
          } else if (rand < 0.8) {
            // 20% chance: 1-3 (less probable)
            heightGameUnits = Math.floor(1 + Math.random() * 3); // 1, 2, or 3
          } else {
            // 20% chance: 9-10 (less probable)
            heightGameUnits = Math.floor(9 + Math.random() * 2); // 9 or 10
          }
          
          // Convert game units to pixels
          // Height range 0-20 maps to 90% of container height (height 20 is where 18 was)
          var topHalfHeight = topHalf.clientHeight;
          heightPx = Math.round((heightGameUnits / 20) * topHalfHeight * 0.9);
          // Width calculated from SVG aspect ratio (129.9 / 255.03 ≈ 0.51)
          width = Math.round(heightPx * 0.51);
        }
        
        // If we have saved dimensions, convert game units to pixels
        // Height range 0-20 maps to 90% of container height (height 20 is where 18 was)
        if (savedHeight && savedWidth) {
          var topHalfHeight = topHalf.clientHeight;
          heightPx = Math.round((heightGameUnits / 20) * topHalfHeight * 0.9);
        }
        
        obstacle.style.height = heightPx + 'px';
        obstacle.style.width = width + 'px';
        obstacle.dataset.heightGameUnits = String(heightGameUnits);
        
        // Store arrival time on obstacle for saving
        obstacle.dataset.arrivalTime = arrivalTime ? String(arrivalTime) : '';
        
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
        heightLabel.textContent = String(heightGameUnits);
        obstacle.appendChild(heightLabel);

        // Fixed pixel animation for 360px CSS width
        // Balloon center is at 27px, obstacles spawn at 360px (right edge)
        // Distance from spawn to balloon: 333px (CSS pixels)
        // Speed: 333px in 16 hours
        var BALLOON_CENTER_X = 27; // Fixed position (CSS pixels)
        var SCREEN_WIDTH = 360; // Fixed CSS pixels (not physical 1080px)
        var DISTANCE_TO_BALLOON = SCREEN_WIDTH - BALLOON_CENTER_X; // 333px
        var hours16 = 16 * 60 * 60 * 1000; // 16 hours in milliseconds
        
        // Animation goes from 360px to -67px (total 427px in CSS pixels)
        var ANIMATION_START_X = 360;
        var ANIMATION_END_X = -67;
        var TOTAL_ANIMATION_DISTANCE = ANIMATION_START_X - ANIMATION_END_X; // 427px
        
        // Time to travel 333px is 16 hours, so time to travel total animation distance is:
        var animationDuration = Math.round(hours16 * (TOTAL_ANIMATION_DISTANCE / DISTANCE_TO_BALLOON));
        
        // Calculate spawn time and arrival time
        var spawnTime = Date.now();
        var calculatedArrivalTime;
        
        if (arrivalTime) {
          // Obstacle is being restored - use saved arrival time
          calculatedArrivalTime = arrivalTime;
          
          var timeUntilArrival = arrivalTime - spawnTime;
          var progress = 1 - (timeUntilArrival / hours16);
          progress = Math.max(0, Math.min(1, progress));
          
          if (progress >= 1) {
            // Obstacle has already passed - don't create it
            return;
          }
          
          if (progress > 0) {
            // Obstacle is already partway through its journey
            var delayMs = Math.round(animationDuration * progress);
            obstacle.style.animation = 'obstacle-sweep ' + animationDuration + 'ms linear';
            obstacle.style.animationDelay = '-' + delayMs + 'ms';
            obstacle.style.left = ANIMATION_START_X + 'px';
          } else {
            // Obstacle hasn't started yet
            obstacle.style.animation = 'obstacle-sweep ' + animationDuration + 'ms linear';
            obstacle.style.left = ANIMATION_START_X + 'px';
          }
          obstacle.dataset.arrivalTime = String(calculatedArrivalTime);
        } else {
          // New obstacle - calculate arrival time
          // Time from spawn to balloon is always 16 hours
          calculatedArrivalTime = spawnTime + hours16;
          obstacle.dataset.arrivalTime = String(calculatedArrivalTime);
          
          // Start animation from right edge
          obstacle.style.animation = 'obstacle-sweep ' + animationDuration + 'ms linear';
          obstacle.style.left = ANIMATION_START_X + 'px';
        }
        
        // Store current values on dataset as well (not used for render now)
        obstacle.dataset.time = '0';
        obstacle.dataset.height = String(heightGameUnits);
        
        // Update info display
        function updateInfo() {
          if (!obstacle.parentNode) return;
          
          var obstacleRect = obstacle.getBoundingClientRect();
          var balloonRect = balloonEl ? balloonEl.getBoundingClientRect() : null;
          
          if (balloonRect) {
            // Calculate time until collision based on saved arrival time
            var arrivalTime = parseInt(obstacle.dataset.arrivalTime, 10);
            var currentTime = Date.now();
            var timeToCollisionMs = Math.max(0, arrivalTime - currentTime);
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
        
        // Save state when obstacle is created (so it's persisted)
        if (!isGameOver) {
          saveGameState();
        }
        
        // Remove after animation completes
        // Calculate time until obstacle leaves screen (arrival time + time to clear screen)
        var timeToArrival = calculatedArrivalTime - spawnTime;
        var timeToClearScreen = animationDuration - timeToArrival;
        var durationToUse = timeToClearScreen > 0 ? timeToClearScreen : animationDuration;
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
            // Only spawn if there are no obstacles currently spawning/approaching from the right
            // Check if any obstacle is still outside view (on the right side, not yet visible)
            var SCREEN_WIDTH = 360; // Fixed CSS pixels (not physical 1080px)
            var canSpawn = true;
            for (var i = 0; i < obstacles.length; i++) {
              var obs = obstacles[i];
              if (obs && obs.parentNode && obs.isConnected) {
                var rect = obs.getBoundingClientRect();
                // If obstacle's left edge is still off-screen to the right, don't spawn another
                // Obstacles start at left: 360px, so check if left > 342px (95% of screen)
                if (rect.left >= SCREEN_WIDTH * 0.95) {
                  canSpawn = false;
                  break;
                }
              }
            }
            
            if (canSpawn) {
              createObstacle();
              // Next spawn: minimum 4 hours + random additional time (up to 10 hours total)
              var randomAdditional = Math.random() * maxAdditionalMs;
              nextSpawnTime = now + minIntervalMs + randomAdditional;
            } else {
              // Check again soon if we can't spawn yet
              nextSpawnTime = now + 60000; // Check again in 1 minute
            }
          }
        }
        
        requestAnimationFrame(scheduleNext);
      }
      
      function start() {
        if (!isRunning) {
          isRunning = true;
          var now = Date.now();
          var topHalf = document.querySelector('.top-half');
          var topHalfHeight = topHalf.clientHeight;
          
          // Helper function to create an obstacle with random height
          function createRandomObstacle(arrivalTime) {
            var rand = Math.random();
            var heightGameUnits;
            if (rand < 0.6) {
              // 60% chance: 4-8 (more probable)
              heightGameUnits = Math.floor(4 + Math.random() * 5); // 4, 5, 6, 7, or 8
            } else if (rand < 0.8) {
              // 20% chance: 1-3 (less probable)
              heightGameUnits = Math.floor(1 + Math.random() * 3); // 1, 2, or 3
            } else {
              // 20% chance: 9-10 (less probable)
              heightGameUnits = Math.floor(9 + Math.random() * 2); // 9 or 10
            }
            
            // Convert to pixels for width calculation
            var heightPx = Math.round((heightGameUnits / 20) * topHalfHeight * 0.9);
            var width = Math.round(heightPx * 0.51);
            
            createObstacle(arrivalTime, heightGameUnits, width);
          }
          
          // Create 3 initial obstacles at different distances to populate the horizon
          // Obstacle 1: at 6 hours distance
          var hours6 = 6 * 60 * 60 * 1000;
          createRandomObstacle(now + hours6);
          
          // Obstacle 2: at 10 hours distance (6 + 4)
          var hours10 = 10 * 60 * 60 * 1000;
          createRandomObstacle(now + hours10);
          
          // Obstacle 3: at 14 hours distance (6 + 4 + 4)
          var hours14 = 14 * 60 * 60 * 1000;
          createRandomObstacle(now + hours14);
          
          // Schedule next obstacle spawn: minimum 4 hours + random additional time (up to 10 hours total)
          // Start from the last obstacle's time
          var randomAdditional = Math.random() * maxAdditionalMs;
          nextSpawnTime = now + hours14 + minIntervalMs + randomAdditional;
        }
      }
      
      function resume(savedNextSpawnTime) {
        // Resume without creating initial obstacle (for state restoration)
        // savedNextSpawnTime should already be adjusted for elapsed time by loadGameState
        if (!isRunning) {
          isRunning = true;
          if (savedNextSpawnTime) {
            nextSpawnTime = savedNextSpawnTime;
            // Don't create initial obstacle when resuming - obstacles should already exist or will spawn naturally
          } else {
            // Fallback: if no saved time, schedule next spawn with proper interval
            var now = Date.now();
            var randomAdditional = Math.random() * maxAdditionalMs;
            nextSpawnTime = now + minIntervalMs + randomAdditional;
          }
        }
      }
      
      function stop() {
        isRunning = false;
      }
      
      function getNextSpawnTime() {
        return nextSpawnTime;
      }
      
      function getCurrentObstacles() {
        // Return a copy of obstacles that are still in the DOM
        return obstacles.slice().filter(function(o) { 
          return o && o.parentNode && o.isConnected; 
        });
      }
      
      function restoreObstacles(obstaclesData, elapsedMs) {
        if (!obstaclesData || !Array.isArray(obstaclesData)) return;
        
        var now = Date.now();
        obstaclesData.forEach(function(obstacleData) {
          if (!obstacleData) return;
          
          // Use arrivalTime if available (new format), otherwise skip (old format)
          var arrivalTime = obstacleData.arrivalTime;
          if (!arrivalTime) {
            // Old format - skip these obstacles
            return;
          }
          
          // Only restore obstacles that haven't arrived yet
          if (arrivalTime > now && obstacleData.height && obstacleData.width) {
            createObstacle(arrivalTime, obstacleData.height, obstacleData.width);
          }
        });
      }
      
      // Start scheduling loop (always runs, but only spawns when isRunning is true)
      requestAnimationFrame(scheduleNext);
      // Don't start automatically - let initialization code decide when to start/resume
      
      // Return control functions
      return {
        start: start,
        resume: resume,
        stop: stop,
        getNextSpawnTime: getNextSpawnTime,
        getCurrentObstacles: getCurrentObstacles,
        restoreObstacles: restoreObstacles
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
      
      // If this is the demo task, mark it as done
      if (card.dataset.taskId === 'demo') {
        localStorage.setItem('lifted-demo-task-done', 'true');
      }
      
      // Store task data before removing card (needed for respawn logic)
      var difficulty = (card.dataset && card.dataset.difficulty) ? card.dataset.difficulty : null;
      var respawnSeconds = card.dataset && card.dataset.respawnSeconds ? parseInt(card.dataset.respawnSeconds, 10) : NaN;
      var fullText = card.dataset.fullText || '';
      var titleEl = card.querySelector('.task-title');
      var label = fullText || (titleEl ? (titleEl.childNodes[0] && titleEl.childNodes[0].nodeValue ? titleEl.childNodes[0].nodeValue.trim() : titleEl.textContent.trim()) : 'Task');
      label = label.replace(/\.\.\.$/, ''); // Clean label from truncation dots
      
      // Cancel any pending timeout for this chosen task (if any) - do this first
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
      
      // Remove the card from DOM immediately (before saving state)
      // This ensures the task won't be saved as ongoing
      card.remove();
      updateTasksEmptyState();
      
      // Move balloon based on difficulty, if present
      if (difficulty) {
        var delta = 0;
        if (difficulty === 'easy') delta = 2;
        else if (difficulty === 'medium') delta = 4;
        else if (difficulty === 'difficult') delta = 6;
        
        // Smooth upward movement over 3 seconds (30% of original speed)
        var targetLine = clampLine(currentBalloonLine - delta);
        var startLine = currentBalloonLine;
        
        // Immediately update the logical position to target (for saving)
        // This ensures reloads restore to the correct final position
        currentBalloonLine = targetLine;
        saveGameState(); // Save immediately with target position and task removed
        
        // Animate the visual position smoothly
        var startTime = Date.now();
        var duration = 3000; // ms
        var lineDifference = startLine - targetLine; // Positive value (going up)
        
        function smoothMove() {
          var elapsed = Date.now() - startTime;
          var progress = Math.min(elapsed / duration, 1);
          
          // Ease-out curve for smooth deceleration
          var eased = 1 - Math.pow(1 - progress, 3);
          
          // Animate the visual offset from lineDifference to 0
          balloonAnimationOffset = lineDifference * (1 - eased);
          updateBalloonPosition();
          
          if (progress < 1) {
            requestAnimationFrame(smoothMove);
          } else {
            // Animation completed - clear offset
            balloonAnimationOffset = 0;
            updateBalloonPosition();
          }
        }
        
        requestAnimationFrame(smoothMove);
      } else {
        // No difficulty change, but still save state immediately to remove task
        saveGameState();
      }

      // Respawn base tasks after their configured interval (legacy respawnSeconds)
      // Note: respawnSeconds, label, and difficulty are already stored above
      if (!isNaN(respawnSeconds) && respawnSeconds > 0 && tasksList) {
            var rid = setTimeout(function(){
              // Recreate the card with same label/difficulty/respawn
              var newCard = createTaskCard(label, difficulty, respawnSeconds);
              tasksList.appendChild(newCard);
              updateTasksEmptyState();
            }, respawnSeconds * 1000);
        baseRespawnTimeoutIds.add(rid);
      }
      
      // Handle new recurrence system
      var recurrenceData = card.dataset.recurrence;
      if (recurrenceData && tasksList) {
        try {
          var recurrenceInfo = JSON.parse(recurrenceData);
          var now = new Date();
          var nextOccurrence = null;
          
          if (recurrenceInfo.type === 'hours') {
            // Recur every N hours
            var hours = parseInt(recurrenceInfo.value, 10) || 1;
            nextOccurrence = new Date(now.getTime() + hours * 60 * 60 * 1000);
          } else if (recurrenceInfo.type === 'days') {
            // Recur daily at midnight
            nextOccurrence = new Date(now);
            nextOccurrence.setHours(24, 0, 0, 0); // Next midnight
          } else if (recurrenceInfo.type === 'weeks') {
            // Recur on specific weekday
            var targetDay = parseInt(recurrenceInfo.value, 10);
            nextOccurrence = new Date(now);
            nextOccurrence.setHours(0, 0, 0, 0);
            var currentDay = nextOccurrence.getDay();
            var daysUntilTarget = (targetDay - currentDay + 7) % 7;
            if (daysUntilTarget === 0) daysUntilTarget = 7; // If today, schedule for next week
            nextOccurrence.setDate(nextOccurrence.getDate() + daysUntilTarget);
          } else if (recurrenceInfo.type === 'months') {
            // Recur on specific day of month
            nextOccurrence = new Date(now);
            nextOccurrence.setHours(0, 0, 0, 0);
            if (recurrenceInfo.value === 'last') {
              // Last day of next month
              nextOccurrence.setMonth(nextOccurrence.getMonth() + 1, 0);
            } else {
              var targetDate = parseInt(recurrenceInfo.value, 10);
              nextOccurrence.setDate(targetDate);
              if (nextOccurrence <= now) {
                nextOccurrence.setMonth(nextOccurrence.getMonth() + 1);
              }
            }
          }
          
          if (nextOccurrence) {
            var delayMs = nextOccurrence.getTime() - now.getTime();
            var rid = setTimeout(function(){
              // Recreate the card with same label/difficulty/recurrence
              var newCard = createTaskCard(label, difficulty, null, recurrenceInfo);
              tasksList.appendChild(newCard);
              updateTasksEmptyState();
              saveGameState();
            }, delayMs);
            baseRespawnTimeoutIds.add(rid);
          }
        } catch (e) {
          console.error('Failed to parse recurrence data:', e);
        }
      }
      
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
          
          // Immediately update the logical position to target (for saving)
          // This ensures reloads restore to the correct final position
          currentBalloonLine = targetLine;
          saveGameState(); // Save immediately with target position
          
          // Animate the visual position smoothly
          var startTime = Date.now();
          var duration = 3000; // ms - 30% of original speed (3 seconds)
          var lineDifference = startLine - targetLine; // Positive value (going up)
          
          function smoothMove() {
            var elapsed = Date.now() - startTime;
            var progress = Math.min(elapsed / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            
            // Animate the visual offset from lineDifference to 0
            balloonAnimationOffset = lineDifference * (1 - eased);
            updateBalloonPosition();
            
            if (progress < 1) {
              requestAnimationFrame(smoothMove);
            } else {
              // Animation completed - clear offset
              balloonAnimationOffset = 0;
              updateBalloonPosition();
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
        
        // Save state after missed task completion
        saveGameState();
      } else {
        // Regular task card completion (saveGameState is called in completeTask)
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
          saveGameState();
          closeCreate();
        } else {
          // Non-basic: add to the pool for that difficulty
          taskPools[difficulty].push({ text: text, seconds: seconds, difficulty: difficulty });
          // If chooser is open, update button states
          setTaskGroupButtonsState();
          saveGameState();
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
          
          // Track task data for persistence
          taskCardData.set(card, {
            startTime: Date.now(),
            timeoutSeconds: seconds
          });
          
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
                sandbag.dataset.label = taskDef.text;
                if (difficulty) sandbag.dataset.difficulty = difficulty;
                sandbag.dataset.sandbagId = 'sandbag-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
                dotsContainer.appendChild(sandbag);
              }
              balloonDotCount += 1;
              saveGameState();
            }
          }, seconds * 1000);
          taskTimeouts.set(card, tid);
          allTimeoutIds.add(tid);
          saveGameState();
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
    // Only initializes tasks that exist in HTML but weren't restored from saved state
    function initExistingTaskCards() {
    var existingCards = document.querySelectorAll('.task-card');
    var demoTaskDone = localStorage.getItem('lifted-demo-task-done') === 'true';
    var tl = document.querySelector('.tasks-list');
    
    existingCards.forEach(function(card) {
      // Remove and skip demo task if it's already done
      if (card.dataset.taskId === 'demo') {
        if (demoTaskDone) {
          // Remove demo task from HTML if it's done
          if (card.parentNode) {
            card.parentNode.removeChild(card);
          }
          return;
        }
        // Skip demo task if state was restored (it will be restored from saved state if needed)
        if (stateWasRestored) {
          if (card.parentNode) {
            card.parentNode.removeChild(card);
          }
          return;
        }
      }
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
          // Replace all text content with truncated version
          // First, save badge if it exists
          var badgeEl = titleEl.querySelector('.task-badge');
          var badgeClone = badgeEl ? badgeEl.cloneNode(true) : null;
          // Clear and rebuild
          titleEl.innerHTML = '';
          titleEl.textContent = truncated;
          // Add badge back if it existed
          if (badgeClone) {
            titleEl.appendChild(document.createTextNode(' '));
            titleEl.appendChild(badgeClone);
          }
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
          
          // Track task data for persistence
          taskCardData.set(card, {
            startTime: Date.now(),
            timeoutSeconds: timeoutSeconds
          });
          
          // Set timeout to add dot and remove card
          var fullText = card.dataset.fullText || fullText;
          var difficulty = card.dataset.difficulty || null;
          var isDemoTask = card.dataset.taskId === 'demo';
          var tid = setTimeout(function(){
            if (card.isConnected) {
              // Mark demo task as done when it times out
              if (isDemoTask) {
                localStorage.setItem('lifted-demo-task-done', 'true');
              }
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
              saveGameState();
            }
          }, timeoutSeconds * 1000);
          taskTimeouts.set(card, tid);
          allTimeoutIds.add(tid);
        }
      }
    });
    }
    
    // Initialize existing task cards after all setup is done
    // Only if no state was restored (state restoration already handles tasks)
    var stateWasRestored = false;
    
    // Try to load saved game state, otherwise start fresh
    var savedState = loadGameState();
    if (savedState && restoreGameState(savedState)) {
      // Game state restored successfully
      stateWasRestored = true;
      saveGameState();
    } else {
      // No saved state, start fresh
      // Constant descent: +1 line (down) every 10 seconds
      restartDescent();
      // Start obstacle spawning (creates initial obstacle)
      if (obstacleSpawnState) {
        obstacleSpawnState.start();
      }
      // Initialize existing task cards from HTML (like demo task)
      initExistingTaskCards();
      saveGameState();
    }
    
    // Update empty state after initialization
    updateTasksEmptyState();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady, { once: true });
  } else {
    onReady();
  }
})();


