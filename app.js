class EnglishPracticeApp {
  constructor() {
    this.words = [];
    this.sessionWords = [];
    this.currentIndex = 0;
    
    // Stats
    this.correctCount = 0;
    this.incorrectCount = 0;
    this.streak = 0;
    this.highStreak = parseInt(localStorage.getItem('eng_practice_high_streak')) || 0;
    
    // Config
    this.mode = 'en-es'; // 'en-es' (English -> Spanish) or 'es-en' (Spanish -> English)
    this.quizType = 'choice'; // 'choice' (Multiple Choice) or 'write' (Written Translation)
    this.categoryFilter = 'all';
    
    // Editor State
    this.editingId = null;
    
    // Synthesizer for Audio FX
    this.audioCtx = null;

    // Default Fallback Vocabulary
    this.defaultVocabulary = [
      { "id": "1", "english": "Always", "spanish": "Siempre", "category": "Adverbs" },
      { "id": "2", "english": "Sometimes", "spanish": "A veces", "category": "Adverbs" },
      { "id": "3", "english": "Never", "spanish": "Nunca", "category": "Adverbs" },
      { "id": "4", "english": "Beautiful", "spanish": "Hermoso", "category": "Adjectives" },
      { "id": "5", "english": "Expensive", "spanish": "Caro", "category": "Adjectives" },
      { "id": "6", "english": "Cheap", "spanish": "Barato", "category": "Adjectives" },
      { "id": "7", "english": "Understand", "spanish": "Entender", "category": "Verbs" },
      { "id": "8", "english": "Remember", "spanish": "Recordar", "category": "Verbs" },
      { "id": "9", "english": "Forget", "spanish": "Olvidar", "category": "Verbs" },
      { "id": "10", "english": "Choose", "spanish": "Elegir", "category": "Verbs" },
      { "id": "11", "english": "Listen", "spanish": "Escuchar", "category": "Verbs" },
      { "id": "12", "english": "Speak", "spanish": "Hablar", "category": "Verbs" },
      { "id": "13", "english": "Read", "spanish": "Leer", "category": "Verbs" },
      { "id": "14", "english": "Write", "spanish": "Escribir", "category": "Verbs" },
      { "id": "15", "english": "Learn", "spanish": "Aprender", "category": "Verbs" }
    ];

    document.addEventListener('DOMContentLoaded', () => this.init());
  }

  async init() {
    this.cacheElements();
    this.bindEvents();
    await this.loadVocabulary();
    this.updateStatsDisplay();
    this.renderWordsTable();
    this.populateCategorySelects();
  }

  cacheElements() {
    // Nav sections
    this.welcomePanel = document.getElementById('welcome-panel');
    this.practicePanel = document.getElementById('practice-panel');
    this.vocabularyPanel = document.getElementById('vocabulary-panel');
    this.resultsPanel = document.getElementById('results-panel');
    this.grammarPanel = document.getElementById('grammar-panel');
    
    // Nav Buttons
    this.btnNavHome = document.getElementById('btn-nav-home');
    this.btnNavVocab = document.getElementById('btn-nav-vocab');
    this.btnNavGrammar = document.getElementById('btn-nav-grammar');
    
    // Mobile Nav Buttons
    this.mobileBtnNavHome = document.getElementById('mobile-btn-nav-home');
    this.mobileBtnNavVocab = document.getElementById('mobile-btn-nav-vocab');
    this.mobileBtnNavGrammar = document.getElementById('mobile-btn-nav-grammar');
    
    // Welcome Panel Controls
    this.modeCards = document.querySelectorAll('.mode-card');
    this.typeCards = document.querySelectorAll('.type-card');
    this.categorySelect = document.getElementById('session-category');
    this.btnStart = document.getElementById('btn-start');
    
    // Practice Panel UI
    this.currentNumDisplay = document.getElementById('current-num');
    this.totalNumDisplay = document.getElementById('total-num');
    this.progressBar = document.getElementById('progress-bar');
    this.categoryTag = document.getElementById('category-tag');
    this.wordTarget = document.getElementById('word-target');
    this.btnPronounce = document.getElementById('btn-pronounce');
    this.btnExit = document.getElementById('btn-exit');
    
    // Quiz types inputs
    this.choiceArea = document.getElementById('choice-area');
    this.writeArea = document.getElementById('write-area');
    this.answerInput = document.getElementById('answer-input');
    this.feedbackBox = document.getElementById('feedback-box');
    
    // Stats elements
    this.statPrecision = document.getElementById('stat-precision');
    this.statStreak = document.getElementById('stat-streak');
    this.statHighStreak = document.getElementById('stat-high-streak');
    
    // Results
    this.radialFill = document.getElementById('radial-fill');
    this.radialPercent = document.getElementById('radial-percent');
    this.resCorrect = document.getElementById('res-correct');
    this.resIncorrect = document.getElementById('res-incorrect');
    this.btnRestart = document.getElementById('btn-restart');
    this.btnResultsHome = document.getElementById('btn-results-home');
    
    // Vocab Editor
    this.vocabSearch = document.getElementById('vocab-search');
    this.wordsTableBody = document.querySelector('#words-table tbody');
    this.vocabForm = document.getElementById('vocab-form');
    this.formEnglish = document.getElementById('form-english');
    this.formSpanish = document.getElementById('form-spanish');
    this.formCategory = document.getElementById('form-category');
    this.btnFormSave = document.getElementById('btn-form-save');
    this.btnFormCancel = document.getElementById('btn-form-cancel');
    this.btnResetDefault = document.getElementById('btn-reset-default');
    this.btnExportJson = document.getElementById('btn-export-json');
  }

  bindEvents() {
    // Navigation
    this.btnNavHome.addEventListener('click', () => this.showPanel('welcome'));
    this.btnNavVocab.addEventListener('click', () => {
      this.showPanel('vocabulary');
      this.renderWordsTable();
    });
    this.btnNavGrammar.addEventListener('click', () => {
      this.showPanel('grammar');
    });

    // Mobile Navigation
    if (this.mobileBtnNavHome) {
      this.mobileBtnNavHome.addEventListener('click', () => this.showPanel('welcome'));
    }
    if (this.mobileBtnNavVocab) {
      this.mobileBtnNavVocab.addEventListener('click', () => {
        this.showPanel('vocabulary');
        this.renderWordsTable();
      });
    }
    if (this.mobileBtnNavGrammar) {
      this.mobileBtnNavGrammar.addEventListener('click', () => {
        this.showPanel('grammar');
      });
    }
    this.btnExit.addEventListener('click', () => {
      if (confirm('¿Estás seguro de que quieres salir de esta sesión?')) {
        this.showPanel('welcome');
      }
    });

    // Welcome setup selections
    this.modeCards.forEach(card => {
      card.addEventListener('click', () => {
        this.modeCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        this.mode = card.dataset.mode;
        
        // Hide/show speaker button base on mode in later view if necessary
        if (this.mode === 'es-en') {
          this.btnPronounce.style.display = 'none'; // Only show pronunciation when prompt is English
        } else {
          this.btnPronounce.style.display = 'flex';
        }
      });
    });

    this.typeCards.forEach(card => {
      card.addEventListener('click', () => {
        this.typeCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        this.quizType = card.dataset.type;
      });
    });

    this.btnStart.addEventListener('click', () => this.startSession());

    // Practice controls
    this.btnPronounce.addEventListener('click', () => this.speakTargetWord());
    
    // Word written answer handling
    this.answerInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        this.checkWrittenAnswer();
      }
    });

    // Results Actions
    this.btnRestart.addEventListener('click', () => this.startSession());
    this.btnResultsHome.addEventListener('click', () => this.showPanel('welcome'));

    // Vocab Editor actions
    this.vocabSearch.addEventListener('input', () => this.renderWordsTable());
    
    this.vocabForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.saveWord();
    });

    this.btnFormCancel.addEventListener('click', () => this.resetForm());
    this.btnResetDefault.addEventListener('click', () => {
      if (confirm('¿Estás seguro de restablecer el vocabulario original? Esto sobrescribirá tus cambios.')) {
        this.resetToDefaultVocabulary();
      }
    });

    this.btnExportJson.addEventListener('click', () => this.exportVocabularyJSON());

    // Grammar interactive constructor logic
    const updateGrammarSentence = () => {
      const subj = document.getElementById('grammar-subj').value;
      const adj1 = document.getElementById('grammar-adj1').value;
      const conj = document.getElementById('grammar-conj').value;
      const pronSelect = document.getElementById('grammar-pron');
      const pron = pronSelect.value;
      const adj2 = document.getElementById('grammar-adj2').value;
      
      // Auto adjust pronoun if subject changes
      if (subj === 'My mother' && pron !== 'she is') {
        pronSelect.value = 'she is';
      } else if (subj === 'My brother' && pron !== 'he is') {
        pronSelect.value = 'he is';
      } else if (subj === 'I' && pron !== 'I am') {
        pronSelect.value = 'I am';
      }

      const finalPron = pronSelect.value;
      document.getElementById('grammar-output').textContent = `${subj} is ${adj1} ${conj} ${finalPron} ${adj2}.`;
    };

    const grammarSelects = ['grammar-subj', 'grammar-adj1', 'grammar-conj', 'grammar-pron', 'grammar-adj2'];
    grammarSelects.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', updateGrammarSentence);
    });
  }

  // Load Vocabulary
  async loadVocabulary() {
    try {
      const response = await fetch('vocabulary.json');
      if (response.ok) {
        const serverWords = await response.json();
        const cached = localStorage.getItem('eng_practice_vocab');
        if (cached) {
          const cachedWords = JSON.parse(cached);
          // Keep custom words added by the user (IDs are timestamps created via Date.now().toString())
          const customWords = cachedWords.filter(w => isNaN(Number(w.id)) || Number(w.id) > 1000);
          
          // Remove duplicates
          const serverWordIds = new Set(serverWords.map(w => w.id));
          const uniqueCustomWords = customWords.filter(w => !serverWordIds.has(w.id));
          
          this.words = [...serverWords, ...uniqueCustomWords];
        } else {
          this.words = serverWords;
        }
        this.saveToStorage();
        return;
      }
    } catch (e) {
      console.warn("Could not fetch vocabulary.json (likely due to CORS or offline). Using localStorage fallback.", e);
    }

    const cached = localStorage.getItem('eng_practice_vocab');
    if (cached) {
      this.words = JSON.parse(cached);
    } else {
      this.words = [...this.defaultVocabulary];
      this.saveToStorage();
    }
  }

  saveToStorage() {
    localStorage.setItem('eng_practice_vocab', JSON.stringify(this.words));
  }

  async resetToDefaultVocabulary() {
    try {
      const response = await fetch('vocabulary.json');
      if (response.ok) {
        this.words = await response.json();
        this.saveToStorage();
        this.renderWordsTable();
        this.populateCategorySelects();
        alert('Vocabulario restablecido correctamente desde el archivo original.');
        return;
      }
    } catch (e) {
      console.error("Could not reset from file, falling back to basic vocabulary.", e);
    }

    this.words = [...this.defaultVocabulary];
    this.saveToStorage();
    this.renderWordsTable();
    this.populateCategorySelects();
    alert('Vocabulario restablecido correctamente al estado básico.');
  }

  exportVocabularyJSON() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(this.words, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href",     dataStr);
    downloadAnchor.setAttribute("download", "vocabulary.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }

  populateCategorySelects() {
    const categories = ['all', ...new Set(this.words.map(w => w.category))];
    
    // In quiz setup
    this.categorySelect.innerHTML = '';
    categories.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat === 'all' ? 'Todas las categorías' : cat;
      this.categorySelect.appendChild(opt);
    });

    // In form selector (ensure "all" is not an option)
    this.formCategory.innerHTML = '';
    const formCategories = [...new Set(this.words.map(w => w.category))];
    if (formCategories.length === 0) formCategories.push('General');
    formCategories.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      this.formCategory.appendChild(opt);
    });
  }

  showPanel(panelName) {
    // Remove active navigation class
    this.btnNavHome.classList.remove('active');
    this.btnNavVocab.classList.remove('active');
    this.btnNavGrammar.classList.remove('active');

    if (this.mobileBtnNavHome) this.mobileBtnNavHome.classList.remove('active');
    if (this.mobileBtnNavVocab) this.mobileBtnNavVocab.classList.remove('active');
    if (this.mobileBtnNavGrammar) this.mobileBtnNavGrammar.classList.remove('active');

    // Hide all
    this.welcomePanel.style.display = 'none';
    this.practicePanel.style.display = 'none';
    this.vocabularyPanel.style.display = 'none';
    this.resultsPanel.style.display = 'none';
    this.grammarPanel.style.display = 'none';

    // Show selected
    if (panelName === 'welcome') {
      this.welcomePanel.style.display = 'block';
      this.btnNavHome.classList.add('active');
      if (this.mobileBtnNavHome) this.mobileBtnNavHome.classList.add('active');
      this.populateCategorySelects(); // update categories dynamically
    } else if (panelName === 'practice') {
      this.practicePanel.style.display = 'block';
    } else if (panelName === 'vocabulary') {
      this.vocabularyPanel.style.display = 'block';
      this.btnNavVocab.classList.add('active');
      if (this.mobileBtnNavVocab) this.mobileBtnNavVocab.classList.add('active');
      this.populateCategorySelects();
    } else if (panelName === 'results') {
      this.resultsPanel.style.display = 'block';
    } else if (panelName === 'grammar') {
      this.grammarPanel.style.display = 'block';
      this.btnNavGrammar.classList.add('active');
      if (this.mobileBtnNavGrammar) this.mobileBtnNavGrammar.classList.add('active');
    }
  }

  // Synthesis audio FX using Web Audio API
  initAudio() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  playAudioTone(frequency, type, duration) {
    try {
      this.initAudio();
      if (!this.audioCtx) return;
      
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, this.audioCtx.currentTime);
      
      gain.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      
      osc.start();
      osc.stop(this.audioCtx.currentTime + duration);
    } catch (e) {
      console.error("Audio synthesis failed", e);
    }
  }

  playSuccessSound() {
    // Ascending high chord
    this.playAudioTone(523.25, 'sine', 0.1); // C5
    setTimeout(() => this.playAudioTone(659.25, 'sine', 0.15), 80); // E5
  }

  playErrorSound() {
    // Low double buzz
    this.playAudioTone(150, 'triangle', 0.15);
    setTimeout(() => this.playAudioTone(110, 'triangle', 0.25), 100);
  }

  // Text-To-Speech Pronunciation
  speakTargetWord() {
    if (this.mode === 'es-en') return; // Don't speak Spanish word in quiz card
    const targetWord = this.sessionWords[this.currentIndex].english;
    this.speakWord(targetWord);
  }

  speakWord(wordText) {
    if ('speechSynthesis' in window) {
      // Cancel current speaking
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(wordText);
      utterance.lang = 'en-US';
      
      // Select an English voice if available
      const voices = window.speechSynthesis.getVoices();
      const enVoice = voices.find(v => v.lang.includes('en-US') || v.lang.includes('en-GB'));
      if (enVoice) utterance.voice = enVoice;

      window.speechSynthesis.speak(utterance);
    } else {
      console.warn("TTS Speech Synthesis is not supported in this browser.");
    }
  }

  // Practice Engine
  startSession() {
    const selectedCategory = this.categorySelect.value;
    let filtered = this.words;
    
    if (selectedCategory !== 'all') {
      filtered = this.words.filter(w => w.category === selectedCategory);
    }

    if (filtered.length < 4 && this.quizType === 'choice') {
      alert('Se necesitan al menos 4 palabras en esta categoría para jugar en modo Opción Múltiple. Por favor, agrega más palabras o selecciona otra categoría.');
      return;
    }
    if (filtered.length === 0) {
      alert('No hay palabras registradas en esta categoría.');
      return;
    }

    // Shuffle and pick up to 10
    const shuffled = [...filtered].sort(() => 0.5 - Math.random());
    this.sessionWords = shuffled.slice(0, 10);
    this.currentIndex = 0;
    this.correctCount = 0;
    this.incorrectCount = 0;
    
    this.showPanel('practice');
    this.renderQuestion();
  }

  renderQuestion() {
    // Reset indicators
    this.practicePanel.classList.remove('success-pulse', 'error-pulse');
    this.feedbackBox.className = 'feedback-box';
    this.feedbackBox.innerHTML = '';
    
    const word = this.sessionWords[this.currentIndex];
    
    // Set progression header
    this.currentNumDisplay.textContent = this.currentIndex + 1;
    this.totalNumDisplay.textContent = this.sessionWords.length;
    const progressPercent = (this.currentIndex / this.sessionWords.length) * 100;
    this.progressBar.style.width = `${progressPercent}%`;
    
    this.categoryTag.textContent = word.category || 'General';
    
    // Set Target display based on Mode
    if (this.mode === 'en-es') {
      this.wordTarget.textContent = word.english;
      this.btnPronounce.style.display = 'flex';
      // Auto speak when word loads
      setTimeout(() => this.speakTargetWord(), 300);
    } else {
      this.wordTarget.textContent = word.spanish;
      this.btnPronounce.style.display = 'none';
    }

    // Render mode inputs
    if (this.quizType === 'choice') {
      this.choiceArea.style.display = 'grid';
      this.writeArea.style.display = 'none';
      this.generateChoices();
    } else {
      this.choiceArea.style.display = 'none';
      this.writeArea.style.display = 'block';
      this.answerInput.value = '';
      this.answerInput.disabled = false;
      this.answerInput.focus();
    }
  }

  generateChoices() {
    const currentWord = this.sessionWords[this.currentIndex];
    const isEnEs = this.mode === 'en-es';
    
    const correctAnswer = isEnEs ? currentWord.spanish : currentWord.english;
    
    // Get distractors from all words
    let possibleDistractors = this.words
      .filter(w => isEnEs ? w.spanish.toLowerCase() !== correctAnswer.toLowerCase() 
                          : w.english.toLowerCase() !== correctAnswer.toLowerCase())
      .map(w => isEnEs ? w.spanish : w.english);

    // Remove duplicates
    possibleDistractors = [...new Set(possibleDistractors)];
    
    // Shuffle and pick 3 distractors
    const distractors = possibleDistractors.sort(() => 0.5 - Math.random()).slice(0, 3);
    
    // Combine correct and distractors, then shuffle
    const allOptions = [correctAnswer, ...distractors].sort(() => 0.5 - Math.random());
    
    this.choiceArea.innerHTML = '';
    allOptions.forEach(option => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.textContent = option;
      btn.addEventListener('click', () => this.checkChoiceAnswer(btn, option, correctAnswer));
      this.choiceArea.appendChild(btn);
    });
  }

  checkChoiceAnswer(selectedBtn, selectedOption, correctOption) {
    // Disable all options immediately to prevent double tapping
    const buttons = this.choiceArea.querySelectorAll('.choice-btn');
    buttons.forEach(btn => btn.disabled = true);
    
    const isCorrect = selectedOption.toLowerCase().trim() === correctOption.toLowerCase().trim();
    
    if (isCorrect) {
      selectedBtn.classList.add('correct');
      this.handleCorrectAnswer();
    } else {
      selectedBtn.classList.add('incorrect');
      
      // Highlight the correct one
      buttons.forEach(btn => {
        if (btn.textContent.toLowerCase().trim() === correctOption.toLowerCase().trim()) {
          btn.classList.add('correct');
        }
      });
      
      this.handleIncorrectAnswer(correctOption);
    }
  }

  checkWrittenAnswer() {
    this.answerInput.disabled = true;
    const userInput = this.answerInput.value.trim().toLowerCase();
    
    const currentWord = this.sessionWords[this.currentIndex];
    const correctOption = this.mode === 'en-es' ? currentWord.spanish : currentWord.english;
    
    // Clean string comparison function (removes accents/spaces/dashes helper)
    const normalizeStr = (str) => {
      return str
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // remove accents
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "") // remove punctuation
        .trim();
    };

    const isCorrect = normalizeStr(userInput) === normalizeStr(correctOption);
    
    if (isCorrect) {
      this.answerInput.style.borderColor = 'var(--success)';
      this.answerInput.style.boxShadow = '0 0 15px var(--success-glow)';
      this.handleCorrectAnswer();
    } else {
      this.answerInput.style.borderColor = 'var(--error)';
      this.answerInput.style.boxShadow = '0 0 15px var(--error-glow)';
      this.handleIncorrectAnswer(correctOption);
    }
  }

  handleCorrectAnswer() {
    this.correctCount++;
    this.streak++;
    if (this.streak > this.highStreak) {
      this.highStreak = this.streak;
      localStorage.setItem('eng_practice_high_streak', this.highStreak);
    }
    
    this.playSuccessSound();
    this.practicePanel.classList.add('success-pulse');
    
    this.feedbackBox.className = 'feedback-box correct-text show';
    this.feedbackBox.textContent = '¡Correcto!';
    
    // If Spanish to English, pronounce the English answer that was just typed/selected!
    if (this.mode === 'es-en') {
      const currentWord = this.sessionWords[this.currentIndex];
      setTimeout(() => this.speakWord(currentWord.english), 200);
    }

    this.updateStatsDisplay();
    setTimeout(() => this.nextQuestion(), 1500);
  }

  handleIncorrectAnswer(correctAnswer) {
    this.incorrectCount++;
    this.streak = 0;
    
    this.playErrorSound();
    this.practicePanel.classList.add('error-pulse');
    
    this.feedbackBox.className = 'feedback-box incorrect-text show';
    this.feedbackBox.innerHTML = `Incorrecto <span class="correct-ans">La respuesta era: <strong>${correctAnswer}</strong></span>`;
    
    // If English to Spanish, user missed the meaning but let's play the English sound again.
    // If Spanish to English, user missed it, play correct English pronunciation to help them learn.
    if (this.mode === 'es-en') {
      setTimeout(() => this.speakWord(correctAnswer), 200);
    }

    this.updateStatsDisplay();
    setTimeout(() => this.nextQuestion(), 2500);
  }

  nextQuestion() {
    this.currentIndex++;
    if (this.currentIndex < this.sessionWords.length) {
      this.renderQuestion();
    } else {
      // Final progress fill
      this.progressBar.style.width = '100%';
      setTimeout(() => this.showResults(), 500);
    }
  }

  showResults() {
    this.showPanel('results');
    
    this.resCorrect.textContent = this.correctCount;
    this.resIncorrect.textContent = this.incorrectCount;
    
    const percentage = Math.round((this.correctCount / this.sessionWords.length) * 100);
    this.radialPercent.textContent = `${percentage}%`;
    
    // SVG radial animation
    const offset = 440 - (440 * percentage) / 100;
    this.radialFill.style.strokeDashoffset = offset;
    
    // Dynamic message
    const resultsHeader = this.resultsPanel.querySelector('h2');
    if (percentage === 100) {
      resultsHeader.textContent = '🏆 ¡Perfecto!';
    } else if (percentage >= 80) {
      resultsHeader.textContent = '🌟 ¡Excelente trabajo!';
    } else if (percentage >= 50) {
      resultsHeader.textContent = '👍 ¡Buen intento!';
    } else {
      resultsHeader.textContent = '📚 ¡Sigue practicando!';
    }
  }

  updateStatsDisplay() {
    const total = this.correctCount + this.incorrectCount;
    const precision = total === 0 ? 0 : Math.round((this.correctCount / total) * 100);
    
    this.statPrecision.textContent = `${precision}%`;
    this.statStreak.textContent = `🔥 ${this.streak}`;
    this.statHighStreak.textContent = `${this.highStreak}`;
  }

  // Vocabulary Manager Logic
  renderWordsTable() {
    const searchQuery = this.vocabSearch.value.toLowerCase().trim();
    
    const filtered = this.words.filter(w => 
      w.english.toLowerCase().includes(searchQuery) ||
      w.spanish.toLowerCase().includes(searchQuery) ||
      w.category.toLowerCase().includes(searchQuery)
    );

    this.wordsTableBody.innerHTML = '';
    
    if (filtered.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="4" style="text-align: center; color: var(--text-muted);">No se encontraron palabras.</td>`;
      this.wordsTableBody.appendChild(tr);
      return;
    }

    // Sort alphabetically by English word
    filtered.sort((a,b) => a.english.localeCompare(b.english));

    filtered.forEach(word => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${word.english}</strong></td>
        <td>${word.spanish}</td>
        <td><span class="category-tag">${word.category || 'General'}</span></td>
        <td class="action-cell">
          <button class="action-btn" title="Editar"><i class="fas fa-edit"></i> 📝</button>
          <button class="action-btn delete-btn" title="Eliminar"><i class="fas fa-trash"></i> 🗑️</button>
        </td>
      `;

      // Event listeners for edit/delete
      const buttons = tr.querySelectorAll('button');
      buttons[0].addEventListener('click', () => this.editWord(word));
      buttons[1].addEventListener('click', () => this.deleteWord(word.id));

      this.wordsTableBody.appendChild(tr);
    });
  }

  saveWord() {
    const english = this.formEnglish.value.trim();
    const spanish = this.formSpanish.value.trim();
    const category = this.formCategory.value.trim();

    if (!english || !spanish || !category) {
      alert('Por favor, rellene todos los campos.');
      return;
    }

    if (this.editingId) {
      // Edit mode
      const idx = this.words.findIndex(w => w.id === this.editingId);
      if (idx !== -1) {
        this.words[idx] = { id: this.editingId, english, spanish, category };
      }
    } else {
      // Add mode
      const id = Date.now().toString(); // unique ID
      this.words.push({ id, english, spanish, category });
    }

    this.saveToStorage();
    this.resetForm();
    this.renderWordsTable();
    this.populateCategorySelects();
  }

  editWord(word) {
    this.editingId = word.id;
    this.formEnglish.value = word.english;
    this.formSpanish.value = word.spanish;
    this.formCategory.value = word.category;
    
    this.btnFormSave.textContent = 'Actualizar';
    this.btnFormCancel.style.display = 'block';
  }

  deleteWord(id) {
    if (confirm('¿Seguro que quieres eliminar esta palabra?')) {
      this.words = this.words.filter(w => w.id !== id);
      this.saveToStorage();
      this.renderWordsTable();
      this.populateCategorySelects();
    }
  }

  resetForm() {
    this.editingId = null;
    this.vocabForm.reset();
    this.btnFormSave.textContent = 'Agregar Palabra';
    this.btnFormCancel.style.display = 'none';
  }
}

// Instantiate the App
const app = new EnglishPracticeApp();
