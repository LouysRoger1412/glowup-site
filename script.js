/*
 * GlowUp Site JavaScript
 *
 * Provides dynamic data binding for the weekly overview and individual day pages. The page uses a simple
 * dictionary of day definitions to drive content. Users can mark tasks complete, which updates radial
 * progress indicators persisted via localStorage. Images open in a lightbox on click. A collapsible
 * summary panel supplies at‑a‑glance stats and streaks. All logic is encapsulated to avoid polluting
 * the global namespace.
 */

(() => {
  /** Utility to format a date as e.g. 'Mon, 12 Aug' */
  function formatDate(date) {
    const options = { weekday: 'short', day: 'numeric', month: 'short' };
    return date.toLocaleDateString(undefined, options);
  }

  /** Get Monday of the current week for consistent week view */
  function startOfWeek(d) {
    const date = new Date(d);
    const day = date.getDay();
    const diff = (day === 0 ? -6 : 1) - day; // Monday as first day
    date.setDate(date.getDate() + diff);
    date.setHours(0, 0, 0, 0);
    return date;
  }

  /** Data definitions for each day. Contains meals, workouts, schedule and other targets. */
  const daysData = {
    mon: {
      name: 'Monday',
      slug: 'mon',
      workoutType: 'Upper A',
      // Use sleek fitness hero image for strength training days
      heroImage: '../assets/hero_strength.png',
      schedule: [
        { time: '7:00 AM', label: 'Wake up & hydrate (500 ml water)', category: 'hydration' },
        { time: '8:00 AM', label: 'Black coffee & light stretching', category: 'routine' },
        { time: '12:00 PM', label: 'Power Protein Plate (break-fast)', category: 'meal' },
        { time: '4:00 PM', label: 'Smart Snack', category: 'snack' },
        { time: '6:00 PM', label: 'Strength workout: Upper (A)', category: 'workout' },
        { time: '7:30 PM', label: 'Balanced Protein Bowl', category: 'meal' },
        { time: '9:00 PM', label: 'Wind down & prep for sleep', category: 'sleep' }
      ],
      meals: [
        {
          title: 'Power Protein Plate',
          // High-quality appetizing image of eggs, tuna, beans and greens
          image: '../assets/meal_power.png',
          macros: { calories: 600, protein: 55, fiber: 10, carbs: 30, fat: 20 },
          ingredients: [
            '3 whole eggs + 2 egg whites',
            '1 can tuna (water packed)',
            '1/2 cup red beans or lentils',
            'Spinach or mixed greens',
            '1 tbsp olive oil'
          ],
          prep: 'Boil or lightly fry the eggs. Drain tuna and beans. Toss all with greens, drizzle olive oil and season to taste.'
        },
        {
          title: 'Smart Snack',
          // Greek yogurt with berries and seeds
          image: '../assets/meal_snack.png',
          macros: { calories: 320, protein: 30, fiber: 9, carbs: 25, fat: 8 },
          ingredients: [
            '200g low‑fat Greek yogurt or 1 scoop whey',
            '1 tbsp chia or flaxseed',
            '1/2 cup berries or a small apple'
          ],
          prep: 'Stir seeds into yogurt or shake with whey. Top with berries or enjoy apple on the side.'
        },
        {
          title: 'Balanced Protein Bowl',
          // Grilled chicken with quinoa and vegetables
          image: '../assets/meal_bowl.png',
          macros: { calories: 700, protein: 60, fiber: 12, carbs: 45, fat: 18 },
          ingredients: [
            '200g grilled chicken breast',
            '1/2 cup cooked quinoa',
            'Broccoli, carrots & zucchini',
            '1 tsp olive oil or avocado slices',
            'Lemon or mustard'
          ],
          prep: 'Season chicken and grill until cooked through. Steam vegetables and cook quinoa. Assemble bowl and drizzle oil; finish with lemon or mustard.'
        }
      ],
      workout: {
        title: 'Upper Body (A)',
        exercises: [
          { name: 'Barbell Bench Press', sets: '4', reps: '6–8', rest: '2–3 min', cues: 'Shoulder blades retracted; feet planted.' },
          { name: 'One‑Arm Dumbbell Row', sets: '4', reps: '8–10 / side', rest: '2 min', cues: 'Neutral spine; pull elbow toward hip.' },
          { name: 'Incline Dumbbell Press', sets: '3', reps: '8–12', rest: '1.5 min', cues: 'Control tempo; avoid flaring elbows.' },
          { name: 'Lat Pulldown / Pull‑ups', sets: '3', reps: '8–12', rest: '1.5 min', cues: 'Drive elbows down; squeeze lats.' },
          { name: 'Lateral Raises', sets: '3', reps: '12–15', rest: '1 min', cues: 'Lead with elbows; small bend in arms.' },
          { name: 'Cable Triceps Pressdown', sets: '3', reps: '10–15', rest: '1 min', cues: 'Keep elbows fixed; full range of motion.' },
          { name: 'Dumbbell Curls', sets: '3', reps: '10–15', rest: '1 min', cues: 'Avoid swinging; squeeze at top.' }
        ],
        warmup: '5 min light cardio + dynamic shoulder and chest openers',
        cooldown: 'Stretch chest, shoulders and triceps for 5 min'
      },
      hydration: { target: 3.5, unit: 'L' },
      sleep: { target: 8, unit: 'hrs' }
    },
    tue: {
      name: 'Tuesday',
      slug: 'tue',
      workoutType: 'Lower A + Zone‑2',
      // Strength training day uses the fitness hero
      heroImage: '../assets/hero_strength.png',
      schedule: [
        { time: '7:00 AM', label: 'Wake up & hydrate (500 ml water)', category: 'hydration' },
        { time: '8:00 AM', label: 'Black coffee & light stretching', category: 'routine' },
        { time: '12:00 PM', label: 'Power Protein Plate', category: 'meal' },
        { time: '4:00 PM', label: 'Smart Snack', category: 'snack' },
        { time: '6:00 PM', label: 'Strength workout: Lower (A) + 20 min Zone‑2', category: 'workout' },
        { time: '7:30 PM', label: 'Balanced Protein Bowl', category: 'meal' },
        { time: '9:00 PM', label: 'Wind down & prep for sleep', category: 'sleep' }
      ],
      meals: [], // filled with Monday meals (copy below)
      workout: {
        title: 'Lower Body (A)',
        exercises: [
          { name: 'Back / Goblet Squat', sets: '4', reps: '6–8', rest: '3 min', cues: 'Brace core; hips below parallel.' },
          { name: 'Romanian Deadlift', sets: '3', reps: '8–10', rest: '2 min', cues: 'Hinge at hips; keep bar close.' },
          { name: 'Bulgarian Split Squat', sets: '3', reps: '8–10 / side', rest: '1.5 min', cues: 'Front knee over toes; torso upright.' },
          { name: 'Calf Raises', sets: '3', reps: '10–15', rest: '1.5 min', cues: 'Full stretch at bottom; squeeze at top.' },
          { name: 'Plank + Side Plank', sets: '3', reps: '45–60 s', rest: '1 min', cues: 'Neutral spine; don’t let hips sag.' }
        ],
        warmup: '5 min light cardio + hip and ankle mobility',
        cooldown: 'Stretch quads, hamstrings and glutes for 5 min'
      },
      hydration: { target: 3.5, unit: 'L' },
      sleep: { target: 8, unit: 'hrs' }
    },
    wed: {
      name: 'Wednesday',
      slug: 'wed',
      workoutType: 'Active Recovery',
      // Active recovery uses running hero
      heroImage: '../assets/hero_running.png',
      schedule: [
        { time: '7:00 AM', label: 'Wake up & hydrate', category: 'hydration' },
        { time: '8:00 AM', label: 'Black coffee & mobility work', category: 'routine' },
        { time: '12:00 PM', label: 'Power Protein Plate', category: 'meal' },
        { time: '4:00 PM', label: 'Smart Snack', category: 'snack' },
        { time: '6:00 PM', label: 'Active recovery: 8K–12K steps + mobility', category: 'workout' },
        { time: '7:30 PM', label: 'Balanced Protein Bowl', category: 'meal' },
        { time: '9:00 PM', label: 'Wind down & prep for sleep', category: 'sleep' }
      ],
      meals: [],
      workout: {
        title: 'Active Recovery',
        exercises: [
          { name: 'Long Walk', sets: '', reps: '8K–12K steps', rest: '', cues: 'Maintain brisk but comfortable pace.' },
          { name: 'Mobility Circuit', sets: '2', reps: '6–10 per move', rest: '', cues: 'Cat‑camel, hip flexor stretch, thoracic rotation, band pull‑apart.' }
        ],
        warmup: 'Light walk and dynamic stretches',
        cooldown: 'Full‑body stretches for 5 min'
      },
      hydration: { target: 3.5, unit: 'L' },
      sleep: { target: 8, unit: 'hrs' }
    },
    thu: {
      name: 'Thursday',
      slug: 'thu',
      workoutType: 'Upper B',
      // Strength training day uses the fitness hero
      heroImage: '../assets/hero_strength.png',
      schedule: [
        { time: '7:00 AM', label: 'Wake up & hydrate', category: 'hydration' },
        { time: '8:00 AM', label: 'Black coffee & mobility', category: 'routine' },
        { time: '12:00 PM', label: 'Power Protein Plate', category: 'meal' },
        { time: '4:00 PM', label: 'Smart Snack', category: 'snack' },
        { time: '6:00 PM', label: 'Strength workout: Upper (B)', category: 'workout' },
        { time: '7:30 PM', label: 'Balanced Protein Bowl', category: 'meal' },
        { time: '9:00 PM', label: 'Wind down & prep for sleep', category: 'sleep' }
      ],
      meals: [],
      workout: {
        title: 'Upper Body (B)',
        exercises: [
          { name: 'Standing Overhead Press', sets: '4', reps: '6–8', rest: '2–3 min', cues: 'Tight core; bar travels in straight line.' },
          { name: 'Pull‑ups / Assisted Pull‑ups', sets: '4', reps: '6–8', rest: '2 min', cues: 'Full range; avoid swinging.' },
          { name: 'Chest Supported Row', sets: '3', reps: '8–12', rest: '1.5 min', cues: 'Squeeze shoulder blades; keep chest on bench.' },
          { name: 'Dips or Push‑ups', sets: '3', reps: 'AMRAP', rest: '1.5 min', cues: 'Maintain tempo; stop shy of failure.' },
          { name: 'Rear‑Delt Fly / Face Pull', sets: '3', reps: '12–15', rest: '1 min', cues: 'Light weight; control motion.' },
          { name: 'Incline Curl', sets: '3', reps: '10–12', rest: '1 min', cues: 'Elbows back; don’t cheat.' },
          { name: 'Overhead Triceps Extension', sets: '3', reps: '10–12', rest: '1 min', cues: 'Keep elbows in; full stretch.' }
        ],
        warmup: '5 min light cardio + shoulder activation',
        cooldown: 'Stretch shoulders, biceps & triceps for 5 min'
      },
      hydration: { target: 3.5, unit: 'L' },
      sleep: { target: 8, unit: 'hrs' }
    },
    fri: {
      name: 'Friday',
      slug: 'fri',
      workoutType: 'Lower B',
      // Strength training day uses the fitness hero
      heroImage: '../assets/hero_strength.png',
      schedule: [
        { time: '7:00 AM', label: 'Wake up & hydrate', category: 'hydration' },
        { time: '8:00 AM', label: 'Black coffee & mobility', category: 'routine' },
        { time: '12:00 PM', label: 'Power Protein Plate', category: 'meal' },
        { time: '4:00 PM', label: 'Smart Snack', category: 'snack' },
        { time: '6:00 PM', label: 'Strength workout: Lower (B)', category: 'workout' },
        { time: '7:30 PM', label: 'Balanced Protein Bowl', category: 'meal' },
        { time: '9:00 PM', label: 'Wind down & prep for sleep', category: 'sleep' }
      ],
      meals: [],
      workout: {
        title: 'Lower Body (B)',
        exercises: [
          { name: 'Trap Bar / Conventional Deadlift', sets: '4', reps: '5–6', rest: '3 min', cues: 'Keep bar close; drive through heels.' },
          { name: 'Leg Press', sets: '3', reps: '8–12', rest: '2 min', cues: 'Full depth; controlled eccentric.' },
          { name: 'Hip Thrust', sets: '3', reps: '8–12', rest: '2 min', cues: 'Top squeeze; avoid hyperextension.' },
          { name: 'Hamstring Curl', sets: '3', reps: '10–12', rest: '1.5 min', cues: 'Smooth movement; no jerking.' },
          { name: 'Pallof Press (Anti‑rotation)', sets: '3', reps: '10–12 / side', rest: '1 min', cues: 'Brace core; arms extended.' }
        ],
        warmup: '5 min light cardio + hip openers',
        cooldown: 'Stretch quads, hamstrings and glutes for 5 min'
      },
      hydration: { target: 3.5, unit: 'L' },
      sleep: { target: 8, unit: 'hrs' }
    },
    sat: {
      name: 'Saturday',
      slug: 'sat',
      workoutType: 'Intervals / Sport',
      // Interval/athletic day uses running hero
      heroImage: '../assets/hero_running.png',
      schedule: [
        { time: '7:00 AM', label: 'Wake up & hydrate', category: 'hydration' },
        { time: '8:00 AM', label: 'Black coffee & mobility', category: 'routine' },
        { time: '12:00 PM', label: 'Power Protein Plate', category: 'meal' },
        { time: '4:00 PM', label: 'Smart Snack', category: 'snack' },
        { time: '6:00 PM', label: 'Optional intervals: 6–8×(:30 hard / 1:30 easy) or sport session', category: 'workout' },
        { time: '7:30 PM', label: 'Balanced Protein Bowl', category: 'meal' },
        { time: '9:00 PM', label: 'Wind down & prep for sleep', category: 'sleep' }
      ],
      meals: [],
      workout: {
        title: 'Intervals / Athletic Day',
        exercises: [
          { name: 'Intervals', sets: '6–8', reps: '30 sec hard / 90 sec easy', rest: '', cues: 'Choose run, row or bike; maintain effort on hard intervals.' },
          { name: 'Optional Sport', sets: '', reps: '30–60 min', rest: '', cues: 'Basketball, soccer, swim, etc.' }
        ],
        warmup: '10 min light cardio & dynamic drills',
        cooldown: 'Stretch and foam roll for 10 min'
      },
      hydration: { target: 3.5, unit: 'L' },
      sleep: { target: 8, unit: 'hrs' }
    },
    sun: {
      name: 'Sunday',
      slug: 'sun',
      workoutType: 'Rest & Long Walk',
      // Rest day uses running hero for gentle movement
      heroImage: '../assets/hero_running.png',
      schedule: [
        { time: '7:00 AM', label: 'Wake up & hydrate', category: 'hydration' },
        { time: '8:00 AM', label: 'Black coffee & mobility', category: 'routine' },
        { time: '12:00 PM', label: 'Power Protein Plate', category: 'meal' },
        { time: '4:00 PM', label: 'Smart Snack', category: 'snack' },
        { time: '6:00 PM', label: 'Long walk & mindfulness', category: 'workout' },
        { time: '7:30 PM', label: 'Balanced Protein Bowl', category: 'meal' },
        { time: '9:00 PM', label: 'Wind down & prep for sleep', category: 'sleep' }
      ],
      meals: [],
      workout: {
        title: 'Rest Day',
        exercises: [
          { name: 'Long Walk', sets: '', reps: '8K–12K steps', rest: '', cues: 'Enjoy fresh air; maintain relaxed pace.' },
          { name: 'Mindfulness', sets: '', reps: '10–15 min', rest: '', cues: 'Breathing exercises or meditation.' }
        ],
        warmup: 'Gentle stretches',
        cooldown: 'Gentle stretches'
      },
      hydration: { target: 3.5, unit: 'L' },
      sleep: { target: 8, unit: 'hrs' }
    }
  };

  // Copy Monday meals to other days to avoid duplication
  ['tue','wed','thu','fri','sat','sun'].forEach(d => {
    daysData[d].meals = JSON.parse(JSON.stringify(daysData.mon.meals));
  });

  /** Render the weekly overview page */
  function buildWeek() {
    const weekGrid = document.querySelector('.week-grid');
    if (!weekGrid) return;
    const monday = startOfWeek(new Date());
    Object.keys(daysData).forEach((key, index) => {
      const day = daysData[key];
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      // Create card element
      const card = document.createElement('div');
      card.className = 'day-card';
      card.setAttribute('data-day', day.slug);
      // Progress ring container
      const svgNS = 'http://www.w3.org/2000/svg';
      const ringSVG = document.createElementNS(svgNS, 'svg');
      ringSVG.classList.add('ring');
      ringSVG.setAttribute('viewBox', '0 0 36 36');
      ringSVG.classList.add('progress-ring');
      const bgCircle = document.createElementNS(svgNS, 'circle');
      bgCircle.setAttribute('cx', '18');
      bgCircle.setAttribute('cy', '18');
      bgCircle.setAttribute('r', '16');
      bgCircle.setAttribute('stroke', '#e5ecf4');
      bgCircle.setAttribute('stroke-width', '4');
      bgCircle.setAttribute('fill', 'none');
      const fgCircle = document.createElementNS(svgNS, 'circle');
      fgCircle.setAttribute('cx', '18');
      fgCircle.setAttribute('cy', '18');
      fgCircle.setAttribute('r', '16');
      fgCircle.setAttribute('stroke', '#0a73b7');
      fgCircle.setAttribute('stroke-width', '4');
      fgCircle.setAttribute('fill', 'none');
      fgCircle.setAttribute('stroke-dasharray', '100');
      fgCircle.setAttribute('stroke-dashoffset', '100');
      fgCircle.setAttribute('stroke-linecap', 'round');
      ringSVG.appendChild(bgCircle);
      ringSVG.appendChild(fgCircle);
      const ringContainer = document.createElement('div');
      ringContainer.className = 'progress-ring';
      ringContainer.appendChild(ringSVG);
      // Content
      const title = document.createElement('h3');
      title.textContent = day.name;
      const dateEl = document.createElement('div');
      dateEl.className = 'date';
      dateEl.textContent = formatDate(date);
      const summary = document.createElement('div');
      summary.className = 'summary';
      summary.textContent = day.workoutType;
      // Append
      card.appendChild(ringContainer);
      card.appendChild(title);
      card.appendChild(dateEl);
      card.appendChild(summary);
      weekGrid.appendChild(card);
      // Set progress if available
      const stored = localStorage.getItem(`progress-${day.slug}`);
      const progress = stored ? parseInt(stored, 10) : 0;
      setProgress(fgCircle, progress);
      // Click event
      card.addEventListener('click', () => {
        window.location.href = `days/${day.slug}.html`;
      });
    });
    // Weekly summary badges and streaks
    renderWeeklySummary();
  }

  /** Set ring progress 0–100 by adjusting stroke-dashoffset */
  function setProgress(circleEl, percent) {
    const offset = 100 - percent;
    circleEl.style.strokeDashoffset = offset;
  }

  /** Render weekly summary section with streaks and highlights */
  function renderWeeklySummary() {
    const summarySection = document.querySelector('.weekly-summary');
    if (!summarySection) return;
    // Compute completions for each day
    let totalComplete = 0;
    let daysCompleted = 0;
    Object.keys(daysData).forEach(key => {
      const stored = localStorage.getItem(`progress-${key}`);
      const val = stored ? parseInt(stored, 10) : 0;
      totalComplete += val;
      if (val >= 100) daysCompleted += 1;
    });
    // Determine streaks and badges
    summarySection.innerHTML = '';
    const heading = document.createElement('h3');
    heading.textContent = 'Weekly Summary';
    summarySection.appendChild(heading);
    const stats = document.createElement('p');
    stats.textContent = `Total Completion: ${Math.round(totalComplete / 7)}% • Days fully completed: ${daysCompleted}/7`;
    summarySection.appendChild(stats);
    const badges = document.createElement('div');
    badges.className = 'badges';
    // Award badges
    if (daysCompleted >= 7) {
      badges.appendChild(createBadge('Perfect Week', '🏆'));
    } else if (daysCompleted >= 5) {
      badges.appendChild(createBadge('Consistency', '🌟'));
    } else if (daysCompleted >= 3) {
      badges.appendChild(createBadge('Getting There', '👍'));
    } else {
      badges.appendChild(createBadge('Start Strong', '💪'));
    }
    summarySection.appendChild(badges);
  }

  /** Create a badge element */
  function createBadge(label, icon) {
    const span = document.createElement('span');
    span.className = 'badge';
    span.innerHTML = `<span>${icon}</span><span>${label}</span>`;
    return span;
  }

  /** Build a day page based on slug */
  function buildDayPage(slug) {
    const data = daysData[slug];
    if (!data) return;
    // Hero
    const heroImg = document.querySelector('.hero img');
    const heroTitle = document.querySelector('.hero .hero-overlay h2');
    const heroDesc = document.querySelector('.hero .hero-overlay p');
    if (heroImg) {
      heroImg.src = data.heroImage;
      heroImg.alt = `${data.name} motivation image`;
      heroImg.onerror = function() {
        this.onerror = null;
        this.src = '../assets/placeholder.png';
      };
    }
    if (heroTitle) heroTitle.textContent = data.name;
    if (heroDesc) heroDesc.textContent = data.workoutType;
    // Timeline
    const timelineEl = document.querySelector('.timeline');
    timelineEl.innerHTML = '';
    data.schedule.forEach((item, idx) => {
      const div = document.createElement('div');
      div.className = 'timeline-item';
      // Checkbox
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.id = `${slug}-task-${idx}`;
      // If previously done
      const doneMap = getDayDoneMap(slug);
      if (doneMap[idx]) cb.checked = true;
      cb.addEventListener('change', () => {
        doneMap[idx] = cb.checked;
        setDayDoneMap(slug, doneMap);
        updateDayProgress(slug);
      });
      // Label
      const timeEl = document.createElement('div');
      timeEl.className = 'time';
      timeEl.textContent = item.time;
      const descEl = document.createElement('div');
      descEl.className = 'desc';
      descEl.textContent = item.label;
      div.appendChild(cb);
      div.appendChild(timeEl);
      div.appendChild(descEl);
      timelineEl.appendChild(div);
    });
    // Meals
    const mealsContainer = document.querySelector('.meals');
    mealsContainer.innerHTML = '';
    data.meals.forEach((meal, idx) => {
      const card = document.createElement('div');
      card.className = 'meal-card';
      // Image
      const img = document.createElement('img');
      img.src = meal.image;
      img.alt = `${meal.title} image`;
      img.addEventListener('click', () => {
        openLightbox(meal.image);
      });
      img.onerror = function() {
        this.onerror = null;
        this.src = '../assets/placeholder.png';
      };
      // Content
      const content = document.createElement('div');
      content.className = 'meal-content';
      const title = document.createElement('h4');
      title.textContent = meal.title;
      const macros = document.createElement('div');
      macros.className = 'macro-list';
      ['calories','protein','fiber','carbs','fat'].forEach(key => {
        const macro = document.createElement('div');
        macro.className = 'macro-item';
        macro.textContent = `${key[0].toUpperCase() + key.slice(1)}: ${meal.macros[key]}${key==='calories'?' kcal': key==='fiber'? ' g': key==='protein'? ' g': key==='carbs'? ' g': ' g'}`;
        macros.appendChild(macro);
      });
      const ingredients = document.createElement('div');
      ingredients.className = 'ingredients';
      ingredients.innerHTML = `<strong>Ingredients:</strong> ${meal.ingredients.join(', ')}`;
      const prep = document.createElement('div');
      prep.className = 'prep';
      prep.innerHTML = `<strong>Prep:</strong> ${meal.prep}`;
      content.appendChild(title);
      content.appendChild(macros);
      content.appendChild(ingredients);
      content.appendChild(prep);
      card.appendChild(img);
      card.appendChild(content);
      mealsContainer.appendChild(card);
    });
    // Workout
    const workoutTitle = document.querySelector('.workout h3');
    const exerciseTable = document.querySelector('.exercise-table');
    const warmupEl = document.querySelector('.workout .warmup');
    const cooldownEl = document.querySelector('.workout .cooldown');
    workoutTitle.textContent = data.workout.title;
    // Table body
    const tbody = exerciseTable.querySelector('tbody');
    tbody.innerHTML = '';
    data.workout.exercises.forEach(ex => {
      const tr = document.createElement('tr');
      ['name','sets','reps','rest','cues'].forEach(key => {
        const td = document.createElement('td');
        td.textContent = ex[key] || '';
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    warmupEl.textContent = `Warm‑up: ${data.workout.warmup}`;
    cooldownEl.textContent = `Cool‑down: ${data.workout.cooldown}`;
    // Hydration & Sleep targets
    const targetContainers = document.querySelectorAll('.target-card');
    targetContainers.forEach(tc => {
      const type = tc.getAttribute('data-type');
      const ring = tc.querySelector('circle.fg');
      const valueEl = tc.querySelector('p span');
      if (type === 'hydration') {
        valueEl.textContent = `${data.hydration.target}${data.hydration.unit}`;
        // Hydration progress is optional; treat done tasks containing hydration category as progress
      } else if (type === 'sleep') {
        valueEl.textContent = `${data.sleep.target}${data.sleep.unit}`;
      }
    });
    // Quick actions
    document.querySelectorAll('.quick-actions button').forEach(btn => {
      btn.addEventListener('click', () => {
        alert('This feature will be available in a future update!');
      });
    });
    // Glance panel toggle
    const glancePanel = document.querySelector('.glance-panel');
    const glanceToggle = document.querySelector('.glance-toggle');
    glanceToggle.addEventListener('click', () => {
      glancePanel.classList.toggle('collapsed');
    });
    // Populate glance panel content
    // Compute and display nutrition summary
    const totalMacros = { calories: 0, protein: 0, fiber: 0, carbs: 0, fat: 0 };
    data.meals.forEach(meal => {
      Object.keys(totalMacros).forEach(k => {
        totalMacros[k] += meal.macros[k] || 0;
      });
    });
    const nutritionEl = document.getElementById('glance-nutrition');
    if (nutritionEl) {
      nutritionEl.textContent = `Calories: ${totalMacros.calories} kcal • Protein: ${totalMacros.protein} g • Fiber: ${totalMacros.fiber} g`;
    }
    // Display workout summary
    const workoutEl = document.getElementById('glance-workout');
    if (workoutEl) {
      const exCount = data.workout.exercises.length;
      workoutEl.textContent = `${data.workout.title} • ${exCount} exercises`;
    }
    updateDayProgress(slug);
  }

  /** Retrieve done map from localStorage for a day */
  function getDayDoneMap(slug) {
    const key = `doneMap-${slug}`;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : {};
  }
  /** Save done map to localStorage */
  function setDayDoneMap(slug, map) {
    localStorage.setItem(`doneMap-${slug}`, JSON.stringify(map));
  }
  /** Update day progress percentage based on completed tasks */
  function updateDayProgress(slug) {
    const data = daysData[slug];
    const doneMap = getDayDoneMap(slug);
    const total = data.schedule.length;
    let completed = 0;
    data.schedule.forEach((_, idx) => {
      if (doneMap[idx]) completed++;
    });
    const percent = Math.floor((completed / total) * 100);
    // Save progress for index view
    localStorage.setItem(`progress-${slug}`, String(percent));
    // Update ring on index page if present
    // Also update rings in day page hydration & sleep? no
    // Update glance panel stats
    const statsEl = document.querySelector('.glance-panel .stats');
    if (statsEl) {
      statsEl.textContent = `Tasks completed: ${completed}/${total} • Progress: ${percent}%`;
    }
    // If there is a ring inside day page? none
  }

  /** Lightbox functionality */
  const lightbox = document.createElement('div');
  lightbox.className = 'lightbox';
  const lightboxImg = document.createElement('img');
  lightbox.appendChild(lightboxImg);
  document.body.appendChild(lightbox);
  lightbox.addEventListener('click', () => {
    lightbox.classList.remove('active');
  });
  function openLightbox(src) {
    lightboxImg.src = src;
    lightbox.classList.add('active');
  }

  // Expose openLightbox to closure scope for meal click
  window.openLightbox = openLightbox;

  /** On DOM ready, determine which page to build */
  document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;
    if (body.dataset.page === 'index') {
      buildWeek();
    } else if (body.dataset.page === 'day') {
      const slug = body.dataset.day;
      buildDayPage(slug);
    }
  });

})();