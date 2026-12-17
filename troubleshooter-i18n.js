(() => {
  const LANGUAGES = [
    { code: 'en', label: 'English' },
    { code: 'fr', label: 'Français' },
    { code: 'es', label: 'Español' },
    { code: 'nl', label: 'Nederlands' },
    { code: 'de', label: 'Deutsch' }
  ];

  const TRANSLATIONS = {
    en: {
      langLabel: 'Language',
      badge: 'Diagnostic Tool',
      pageTitle: 'Interactive Troubleshooter',
      pageSubtitle: 'Follow the wizard below to diagnose and resolve the most common issues you might experience in Leef Browser.',
      startOver: 'Start over',
      footerPrompt: "Still having issues? We're happy to help!",
      footerTicket: 'Open GitHub Ticket',
      footerEmail: 'Email Support',
      docsFooterHtml: 'Still having issues? We\'re happy to help! Open a <a href="#bug-reporting" style="color: var(--primary-color); text-decoration: underline; font-weight: 700;">GitHub ticket</a> or email us at <a href="mailto:contact.qtech@proton.me" style="color: var(--primary-color); text-decoration: underline; font-weight: 700;">contact.qtech@proton.me</a>',
      questions: {
        'start': {
          q: "What's the main problem?",
          opts: {
            'installation-issues': "I'm having trouble downloading, installing, or updating the browser",
            'site-loading': "A specific website isn't loading or looks broken",
            'search-privacy': 'Search, Google calculators/dictionary, & privacy settings',
            'video-issues': 'Video player, Netflix/Spotify DRM, & audio troubleshooting',
            'performance': 'Performance, memory, & tab hibernation troubleshooting',
            'other-issues': 'Something else / Crashing or visual glitches'
          }
        },
        'installation-issues': {
          q: 'What specific installation or update issue are you encountering?',
          opts: {
            'updater-fail-result': "The in-app automatic updater isn't working",
            'already-open-result': 'The installer says Leef is already open',
            'smartscreen-result': 'Windows SmartScreen ("Windows protected your PC") is blocking me',
            'gatekeeper-result': "macOS says it can't open Leef because it's from an unidentified developer"
          }
        },
        'search-privacy': {
          q: 'What search or privacy behavior are you seeing?',
          opts: {
            'google-widgets-result': 'Google calculators, weather, or unit converters disappeared',
            'search-fallback-result': 'Sometimes I Google something and it redirects me to DuckDuckGo',
            'autocomplete-result': "Address bar search suggestions aren't appearing as I type",
            'setup': 'I want to clear my browsing data or re-run first-time setup'
          }
        },
        'video-issues': {
          q: 'What kind of media issue are you experiencing?',
          opts: {
            'youtube': "YouTube videos won't play or speed through strangely",
            'drm-result': "Netflix, Spotify, or Disney+ won't play protected media",
            'audio': 'Music or audio stops/stutters in background tabs'
          }
        },
        'other-issues': {
          q: 'Which category does the issue fall into?',
          opts: {
            'performance': 'Memory/CPU usage is too high',
            'other-issues-visual': 'Visual glitches, flickering, or black/white screens',
            'other-issues-network': 'Network errors (ERR_CONNECTION_...)',
            'ssl-clock-result': 'Websites show security certificate warnings (SSL errors)',
            'recovery-mode-result': "The browser keeps crashing or won't open"
          }
        },
        'site-loading': {
          q: 'What does the loading issue look like?',
          opts: {
            'adblock-check': 'The site has missing elements, broken layout, or blocks access',
            'ssl-clock-result': 'I see an SSL security certificate warning (e.g., date/time error)',
            'other-issues-network': 'I see a connection/network error page (e.g., ERR_CONNECTION_RESET)'
          }
        },
        'adblock-check': {
          q: 'Are you using "Comprehensive" ad-blocking or Fingerprinting Labs?',
          opts: {
            'site-loading-yes': 'Yes, Comprehensive blocking or Fingerprinting Protection is on',
            'site-loading-no': "No, I'm using Basic or None"
          }
        },
        'youtube': {
          q: 'What exactly is happening on YouTube?',
          opts: {
            'youtube-blocked': "The video won't play / Ad-blocker detected",
            'youtube-warp': 'The video is playing at 16x speed or delays starting'
          }
        },
        'audio': {
          q: 'Does it happen when you switch to another tab?',
          opts: {
            'audio-background': 'Yes, the tab suspends or pauses after a few minutes in the background',
            'audio-random': 'No, audio stutters or crackles during playback'
          }
        },
        'performance': {
          q: 'Do you usually have many tabs open at once?',
          opts: {
            'performance-yes': "Yes, I'm a tab hoarder",
            'performance-no': 'No, just a few'
          }
        }
      },
      results: {
        'site-loading-yes': {
          title: 'Suggested Solution: Dial Back Blocking or Lab Spoofing',
          body: [
            'Comprehensive blocking (or experimental flags like <strong>Stealth User Agent</strong> and <strong>Font Masking</strong> in <strong>Leef Labs</strong>) can occasionally break strict sites. Try switching Ad &amp; Tracker Blocking to <strong>Basic</strong> via <strong>Settings &gt; Privacy &amp; Security</strong>, or clearing cookies for that site via the <strong>Globe Icon &gt; Clear Site Cookies</strong>.',
            '<em>If this doesn\'t fix it, please <a href="{docs}bug-reporting">report the issue</a> so we can improve Leef.</em>'
          ]
        },
        'site-loading-no': {
          title: 'Suggested Solution: Clear Site Cookies or Use Recovery Mode',
          body: [
            'First try clicking the address bar <strong>Globe Icon &gt; Clear Site Cookies</strong> and refreshing. If multiple sites fail to render properly, launch <a href="{docs}recovery-mode">Recovery Mode</a> (hold <strong>Shift</strong> while opening Leef) and select <strong>Reset Window</strong> or <strong>Reset Config</strong> (note: Reset Config also resets bookmarks).',
            '<em>Still broken? Please <a href="{docs}bug-reporting">reach out</a> and we\'ll help you get it sorted.</em>'
          ]
        },
        'youtube-blocked': {
          title: 'Suggested Solution: Refresh Filter Lists or Switch Blocking Tier',
          body: [
            'Go to <strong>Settings &gt; Privacy &amp; Security</strong> and click <strong>Refresh Engine &amp; Lists</strong> to pull the latest filter updates. If YouTube still blocks playback, temporarily switch Ad &amp; Tracker Blocking to <strong>Basic</strong> or <strong>None</strong>.',
            '<em>Not working? Please <a href="{docs}bug-reporting">let us know</a>. We track these changes closely to keep Leef compatible.</em>'
          ]
        },
        'youtube-warp': {
          title: 'Suggested Solution: Disable "YouTube Warp Speed" in Leef Labs',
          body: [
            'You likely enabled <strong>YouTube Warp Speed</strong> in <strong>Leef Labs</strong> (accessible from the <strong>Labs</strong> button on the Leef Hub or <strong>Settings &gt; Advanced &gt; Labs</strong>). It fast-forwards unskippable ads at 16x speed, which can cause a 5&ndash;10s startup delay or affect video playback. Toggle it off and reload.'
          ]
        },
        'drm-result': {
          title: 'Suggested Solution: Check Widevine CDM Availability & Labs',
          body: [
            'Because Leef doesn\'t ship proprietary blobs in its open-source installer, it automatically loads the signed Widevine DRM module from a local installation of <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong> (or system Chromium on Linux). Make sure Chrome or Edge is installed on your machine, and verify that <strong>Block DRM Content</strong> is turned OFF in <strong>Settings &gt; Advanced &gt; Labs</strong>.'
          ]
        },
        'audio-background': {
          title: 'Suggested Solution: Adjust Background Activity Limits',
          body: [
            'Open <strong>Settings &gt; Performance</strong> and toggle OFF <strong>Background activity limits</strong> (which suspends inactive tabs after 5 minutes to save memory) or raise/disable your <strong>RAM Limiter</strong> threshold.',
            '<em>Still stopping? Open a <a href="{docs}bug-reporting">ticket</a> or email us!</em>'
          ]
        },
        'audio-random': {
          title: 'Suggested Solution: Check CPU Limiter & Audio Scrambler',
          body: [
            'In <strong>Settings &gt; Performance</strong>, check that your <strong>CPU Limiter</strong> slider isn\'t set too low and try toggling off <strong>Efficiency Mode</strong>. If you hear slight crackling, also check <strong>Settings &gt; Advanced &gt; Labs</strong> and make sure <strong>Audio Scrambler</strong> (part of Fingerprinting Protection) is turned off.'
          ]
        },
        'performance-yes': {
          title: 'Suggested Solution: Enable Efficiency Mode & RAM/CPU Limiters',
          body: [
            'Head to <strong>Settings &gt; Performance</strong> and enable <a href="{docs}efficiency-mode">Efficiency Mode</a>, keep <strong>Background activity limits</strong> enabled, and set a <strong>RAM Limiter</strong> budget (up to 4000 MB) so Leef automatically freezes idle tabs before memory balloons.'
          ]
        },
        'performance-no': {
          title: 'Suggested Solution: Check Plugins or Rebuild AppData',
          body: [
            'If Leef feels sluggish with only a few tabs, check your active plugins in the toolbar <strong>Plugins</strong> menu, or launch <a href="{docs}recovery-mode">Recovery Mode</a> (hold <strong>Shift</strong> at launch) and use <strong>Rebuild AppData</strong> for a clean slate (note: this clears all local sessions and data).'
          ]
        },
        'other-issues-visual': {
          title: 'Suggested Solution: Launch with <code>--disable-gpu</code> or Reset Window',
          body: [
            'Visual glitches, black/white windows, or flickering are typically caused by GPU driver conflicts with Chromium. Try launching Leef from your terminal with the <code>--disable-gpu</code> flag, or hold <strong>Shift</strong> at launch to open <a href="{docs}recovery-mode">Recovery Mode</a> and select <strong>Reset Window</strong>.'
          ]
        },
        'other-issues-network': {
          title: 'Suggested Solution: Check DNS over HTTPS, Proxy, & Connection',
          body: [
            'Network errors like <code>ERR_CONNECTION_RESET</code> are usually external, or caused by ISP conflicts with custom DNS/proxy settings. Check <strong>DNS over HTTPS</strong> and <strong>Proxy Settings</strong> under <strong>Settings &gt; Advanced</strong>. See more in <a href="{docs}other-issues">Other Common Issues</a>.'
          ]
        },
        'recovery-mode-result': {
          title: 'Suggested Solution: Launch Recovery Mode',
          body: [
            'Hold <strong>Shift</strong> while opening Leef (or launch with <code>--recovery</code>) to open <a href="{docs}recovery-mode">Recovery Mode</a>. From there you can reset window bounds, save a scrubbed diagnostic log (<code>leef-diagnostic.txt</code>), reset config, or rebuild AppData.'
          ]
        },
        'setup': {
          title: 'Suggested Solution: Clear Data or Redo First-Time Setup',
          body: [
            'Go to <strong>Settings &gt; Privacy &amp; Security</strong> and click <strong>Clear Data Now</strong> (to wipe history, cookies, and cache) or <strong>Redo First-Time Setup</strong> to walk through the onboarding wizard again.'
          ]
        },
        'google-widgets-result': {
          title: 'Suggested Solution: Switch AI Blocker to "Visual Hide" or Enable Native Dictionary',
          body: [
            'By default, Leef uses <strong>Deep Block</strong> (<code>&amp;udm=14</code> Web mode) so Google never generates AI Overviews on its servers—which also strips Google\'s interactive calculator and weather widgets. To keep Google search widgets while still hiding AI Overviews, switch <strong>Google AI Overview Blocker</strong> to <strong>Visual Hide</strong> in <strong>Settings &gt; Browsing</strong>. For word definitions, keep <strong>Native Dictionary Card</strong> toggled ON!'
          ]
        },
        'updater-fail-result': {
          title: 'Suggested Solution: Download Direct Update',
          body: [
            'Leef includes a built-in self-updater on Windows and macOS (v1.3.0+). If an automatic update fails or you are running the Linux AppImage, download the latest release directly from our <a href="downloads">Downloads page</a> or <a href="https://github.com/git-QTech/leef/releases">GitHub Releases</a>.'
          ]
        },
        'already-open-result': {
          title: 'Suggested Solution: Close Background Process or Use OS-Native Build',
          body: [
            'Make sure all Leef windows are closed (check Task Manager / Activity Monitor for lingering Leef processes). Also ensure you aren\'t running the Windows <code>.exe</code> through Wine/Proton on macOS or Linux—download the native macOS Universal <code>.dmg</code> or Linux <code>.AppImage</code> instead.'
          ]
        },
        'smartscreen-result': {
          title: 'Suggested Solution: Bypass Windows SmartScreen',
          body: [
            'Because Leef is a CC0 open-source project and does not pay corporate certificate authorities, Windows Defender SmartScreen may display "Windows protected your PC". Click <strong>More Info</strong> and then <strong>Run Anyway</strong>. You can verify the binary\'s cryptographic checksum first via our <a href="{docs}installation">Verification guide</a>.'
          ]
        },
        'gatekeeper-result': {
          title: 'Suggested Solution: Allow Open in macOS Gatekeeper',
          body: [
            'On first launch, right-click (or Control-click) <strong>Leef Browser</strong> in your <strong>Applications</strong> folder and choose <strong>Open</strong>. If macOS still blocks it, open <strong>System Settings &gt; Privacy &amp; Security</strong>, scroll down to Security, and click <strong>Open Anyway</strong>. Once installed, Leef\'s native macOS self-updater (v1.3.0+) handles future updates automatically without Gatekeeper prompts.'
          ]
        },
        'autocomplete-result': {
          title: 'Suggested Solution: Enable Live Autocomplete Suggestions',
          body: [
            'To protect your privacy, Leef disables live search suggestions by default so your keystrokes aren\'t sent to external APIs while typing. You can turn live suggestions on anytime in <strong>Settings &gt; Browsing</strong> (or <strong>Settings &gt; Privacy &amp; Security</strong>) by toggling ON <strong>Live Autocomplete Suggestions</strong>.'
          ]
        },
        'ssl-clock-result': {
          title: 'Suggested Solution: Check System Date & Time',
          body: [
            'Chromium requires accurate system time to establish secure HTTPS connections. Verify that your operating system\'s date, time, and timezone are set to synchronize automatically.'
          ]
        },
        'search-fallback-result': {
          title: 'Suggested Solution: Search Engine Safe Mode Fallback',
          body: [
            'This is expected crash protection! When Google changes its search scripts in ways that conflict with AI Overview filtering and cause a renderer crash, Leef\'s <strong>Search Engine Safe Mode</strong> automatically reloads your query on DuckDuckGo so you never get stuck in a crash loop.'
          ]
        }
      }
    },

    fr: {
      langLabel: 'Langue',
      badge: 'Outil de diagnostic',
      pageTitle: 'Dépanneur interactif',
      pageSubtitle: 'Suivez l\'assistant ci-dessous pour diagnostiquer et résoudre les problèmes les plus courants dans Leef Browser.',
      startOver: 'Recommencer',
      footerPrompt: 'Toujours un problème ? Nous sommes là pour vous aider !',
      footerTicket: 'Ouvrir un ticket GitHub',
      footerEmail: 'Assistance par e-mail',
      docsFooterHtml: 'Toujours un problème ? Nous sommes ravis de vous aider ! Ouvrez un <a href="#bug-reporting" style="color: var(--primary-color); text-decoration: underline; font-weight: 700;">ticket GitHub</a> ou écrivez-nous à <a href="mailto:contact.qtech@proton.me" style="color: var(--primary-color); text-decoration: underline; font-weight: 700;">contact.qtech@proton.me</a>',
      questions: {
        'start': {
          q: 'Quel est le problème principal ?',
          opts: {
            'installation-issues': 'J\'ai des difficultés à télécharger, installer ou mettre à jour le navigateur',
            'site-loading': 'Un site web spécifique ne charge pas ou s\'affiche mal',
            'search-privacy': 'Recherche, calculatrice/dictionnaire Google et paramètres de confidentialité',
            'video-issues': 'Lecteur vidéo, DRM Netflix/Spotify et problèmes audio',
            'performance': 'Performances, mémoire et mise en veille des onglets',
            'other-issues': 'Autre chose / Plantages ou bugs graphiques'
          }
        },
        'installation-issues': {
          q: 'Quel problème d\'installation ou de mise à jour rencontrez-vous ?',
          opts: {
            'updater-fail-result': 'La mise à jour automatique intégrée ne fonctionne pas',
            'already-open-result': 'L\'installeur indique que Leef est déjà ouvert',
            'smartscreen-result': 'Windows SmartScreen (« Windows a protégé votre ordinateur ») me bloque',
            'gatekeeper-result': 'macOS indique qu\'il ne peut pas ouvrir Leef (développeur non identifié)'
          }
        },
        'search-privacy': {
          q: 'Quel comportement de recherche ou de confidentialité observez-vous ?',
          opts: {
            'google-widgets-result': 'La calculatrice, la météo ou les convertisseurs Google ont disparu',
            'search-fallback-result': 'Parfois, une recherche Google me redirige vers DuckDuckGo',
            'autocomplete-result': 'Les suggestions de recherche n\'apparaissent pas dans la barre d\'adresse',
            'setup': 'Je veux effacer mes données de navigation ou relancer la configuration initiale'
          }
        },
        'video-issues': {
          q: 'Quel type de problème multimédia rencontrez-vous ?',
          opts: {
            'youtube': 'Les vidéos YouTube ne se lancent pas ou accélèrent étrangement',
            'drm-result': 'Netflix, Spotify ou Disney+ ne lisent pas les contenus protégés',
            'audio': 'La musique ou l\'audio s\'arrête ou saccade en arrière-plan'
          }
        },
        'other-issues': {
          q: 'À quelle catégorie correspond le problème ?',
          opts: {
            'performance': 'L\'utilisation de la mémoire (RAM) ou du processeur (CPU) est trop élevée',
            'other-issues-visual': 'Bugs visuels, scintillements ou écrans noirs/blancs',
            'other-issues-network': 'Erreurs réseau (ERR_CONNECTION_...)',
            'ssl-clock-result': 'Les sites affichent des avertissements de certificat de sécurité (SSL)',
            'recovery-mode-result': 'Le navigateur plante sans cesse ou ne s\'ouvre plus'
          }
        },
        'site-loading': {
          q: 'À quoi ressemble le problème de chargement ?',
          opts: {
            'adblock-check': 'Des éléments manquent, la mise en page est cassée ou l\'accès est bloqué',
            'ssl-clock-result': 'Je vois un avertissement de certificat SSL (ex. erreur de date/heure)',
            'other-issues-network': 'Je vois une page d\'erreur réseau (ex. ERR_CONNECTION_RESET)'
          }
        },
        'adblock-check': {
          q: 'Utilisez-vous le blocage « Complet » (Comprehensive) ou les options anti-empreinte de Leef Labs ?',
          opts: {
            'site-loading-yes': 'Oui, le blocage complet ou la protection anti-empreinte est activée',
            'site-loading-no': 'Non, j\'utilise Basique ou Aucun'
          }
        },
        'youtube': {
          q: 'Que se passe-t-il exactement sur YouTube ?',
          opts: {
            'youtube-blocked': 'La vidéo ne se lance pas / Bloqueur de publicités détecté',
            'youtube-warp': 'La vidéo tourne en vitesse 16x ou met du temps à démarrer'
          }
        },
        'audio': {
          q: 'Cela se produit-il lorsque vous changez d\'onglet ?',
          opts: {
            'audio-background': 'Oui, l\'onglet se met en pause après quelques minutes en arrière-plan',
            'audio-random': 'Non, l\'audio saccade ou grésille pendant la lecture'
          }
        },
        'performance': {
          q: 'Avez-vous généralement beaucoup d\'onglets ouverts en même temps ?',
          opts: {
            'performance-yes': 'Oui, j\'accumule les onglets',
            'performance-no': 'Non, seulement quelques-uns'
          }
        }
      },
      results: {
        'site-loading-yes': {
          title: 'Solution suggérée : Réduire le niveau de blocage ou les options Labs',
          body: [
            'Le blocage <strong>Complet</strong> (ou des options expérimentales comme <strong>Stealth User Agent</strong> et <strong>Font Masking</strong> dans <strong>Leef Labs</strong>) peut parfois casser certains sites stricts. Essayez de passer le bloqueur en mode <strong>Basique</strong> via <strong>Paramètres &gt; Confidentialité et sécurité</strong>, ou effacez les cookies du site via l\'<strong>icône Globe &gt; Effacer les cookies du site</strong>.',
            '<em>Si cela ne résout pas le souci, <a href="{docs}bug-reporting">signalez le problème</a> afin que nous puissions améliorer Leef.</em>'
          ]
        },
        'site-loading-no': {
          title: 'Solution suggérée : Effacer les cookies du site ou utiliser le Mode Récupération',
          body: [
            'Cliquez d\'abord sur l\'<strong>icône Globe &gt; Effacer les cookies du site</strong> puis rechargez. Si plusieurs sites s\'affichent mal, lancez le <a href="{docs}recovery-mode">Mode Récupération</a> (maintenez <strong>Maj / Shift</strong> au démarrage de Leef) et choisissez <strong>Reset Window</strong> ou <strong>Reset Config</strong> (attention : Reset Config réinitialise aussi vos favoris).',
            '<em>Toujours cassé ? <a href="{docs}bug-reporting">Contactez-nous</a> et nous vous aiderons.</em>'
          ]
        },
        'youtube-blocked': {
          title: 'Solution suggérée : Actualiser les listes de filtres ou changer le niveau de blocage',
          body: [
            'Allez dans <strong>Paramètres &gt; Confidentialité et sécurité</strong> et cliquez sur <strong>Actualiser le moteur et les listes</strong>. Si YouTube bloque toujours la lecture, passez temporairement le bloqueur de publicités sur <strong>Basique</strong> ou <strong>Aucun</strong>.',
            '<em>Toujours bloqué ? <a href="{docs}bug-reporting">Prévenez-nous</a> pour que nous adaptions nos filtres.</em>'
          ]
        },
        'youtube-warp': {
          title: 'Solution suggérée : Désactiver « YouTube Warp Speed » dans Leef Labs',
          body: [
            'Vous avez probablement activé <strong>YouTube Warp Speed</strong> dans <strong>Leef Labs</strong> (accessible via le bouton <strong>Labs</strong> sur le Leef Hub ou <strong>Paramètres &gt; Avancé &gt; Labs</strong>). Cette option accélère les publicités non désactivables en 16x, ce qui peut causer un délai de 5 à 10 secondes ou perturber la lecture. Désactivez-la et rechargez.'
          ]
        },
        'drm-result': {
          title: 'Solution suggérée : Vérifier Widevine CDM et Leef Labs',
          body: [
            'Pour rester 100 % open source sans binaires propriétaires, Leef charge automatiquement le module Widevine signé depuis une installation locale de <strong>Google Chrome</strong> ou <strong>Microsoft Edge</strong> (ou Chromium système sur Linux). Assurez-vous que Chrome ou Edge est installé sur votre ordinateur, et vérifiez que <strong>Block DRM Content</strong> est DÉSACTIVÉ dans <strong>Paramètres &gt; Avancé &gt; Labs</strong>.'
          ]
        },
        'audio-background': {
          title: 'Solution suggérée : Ajuster les limites d\'activité en arrière-plan',
          body: [
            'Ouvrez <strong>Paramètres &gt; Performances</strong> et désactivez <strong>Limites d\'activité en arrière-plan</strong> (qui suspend les onglets inactifs après 5 minutes pour économiser la RAM) ou augmentez/désactivez le <strong>Limiteur de RAM</strong>.',
            '<em>L\'audio s\'arrête encore ? Ouvrez un <a href="{docs}bug-reporting">ticket</a> ou écrivez-nous !</em>'
          ]
        },
        'audio-random': {
          title: 'Solution suggérée : Vérifier le limiteur CPU et Audio Scrambler',
          body: [
            'Dans <strong>Paramètres &gt; Performances</strong>, vérifiez que le <strong>Limiteur CPU</strong> n\'est pas trop bas et essayez de désactiver le <strong>Mode Efficacité</strong>. Si vous entendez de légers grésillements, vérifiez aussi dans <strong>Paramètres &gt; Avancé &gt; Labs</strong> que <strong>Audio Scrambler</strong> est désactivé.'
          ]
        },
        'performance-yes': {
          title: 'Solution suggérée : Activer le Mode Efficacité et les limiteurs RAM/CPU',
          body: [
            'Rendez-vous dans <strong>Paramètres &gt; Performances</strong> et activez le <a href="{docs}efficiency-mode">Mode Efficacité</a>, gardez les <strong>Limites d\'activité en arrière-plan</strong> activées et définissez un plafond de <strong>Limiteur de RAM</strong> (jusqu\'à 4000 Mo) pour geler automatiquement les onglets inactifs.'
          ]
        },
        'performance-no': {
          title: 'Solution suggérée : Vérifier les plugins ou reconstruire AppData',
          body: [
            'Si Leef semble lent avec peu d\'onglets, vérifiez vos plugins actifs dans le menu <strong>Plugins</strong> de la barre d\'outils, ou ouvrez le <a href="{docs}recovery-mode">Mode Récupération</a> (maintenez <strong>Maj / Shift</strong> au lancement) et choisissez <strong>Rebuild AppData</strong> (attention : efface toutes les données locales et sessions).'
          ]
        },
        'other-issues-visual': {
          title: 'Solution suggérée : Lancer avec <code>--disable-gpu</code> ou réinitialiser la fenêtre',
          body: [
            'Les bugs graphiques, fenêtres noires/blanches ou scintillements proviennent généralement d\'un conflit entre Chromium et le pilote GPU. Essayez de lancer Leef depuis un terminal avec l\'option <code>--disable-gpu</code>, ou maintenez <strong>Maj / Shift</strong> au lancement pour ouvrir le <a href="{docs}recovery-mode">Mode Récupération</a> et choisir <strong>Reset Window</strong>.'
          ]
        },
        'other-issues-network': {
          title: 'Solution suggérée : Vérifier DNS sur HTTPS, proxy et connexion',
          body: [
            'Les erreurs réseau comme <code>ERR_CONNECTION_RESET</code> sont souvent externes ou liées à un conflit DNS/proxy. Vérifiez <strong>DNS over HTTPS</strong> et <strong>Paramètres proxy</strong> dans <strong>Paramètres &gt; Avancé</strong>. Plus d\'infos dans <a href="{docs}other-issues">Autres problèmes courants</a>.'
          ]
        },
        'recovery-mode-result': {
          title: 'Solution suggérée : Lancer le Mode Récupération',
          body: [
            'Maintenez <strong>Maj / Shift</strong> pendant l\'ouverture de Leef (ou lancez avec <code>--recovery</code>) pour accéder au <a href="{docs}recovery-mode">Mode Récupération</a>. Vous pourrez réinitialiser la fenêtre, enregistrer un journal de diagnostic anonymisé (<code>leef-diagnostic.txt</code>), réinitialiser la config ou reconstruire AppData.'
          ]
        },
        'setup': {
          title: 'Solution suggérée : Effacer les données ou relancer la configuration',
          body: [
            'Allez dans <strong>Paramètres &gt; Confidentialité et sécurité</strong> et cliquez sur <strong>Effacer les données maintenant</strong> ou <strong>Refaire la configuration initiale</strong> pour relancer l\'assistant de bienvenue.'
          ]
        },
        'google-widgets-result': {
          title: 'Solution suggérée : Passer le bloqueur IA en « Masquage visuel » ou activer le Dictionnaire natif',
          body: [
            'Par défaut, Leef utilise <strong>Blocage profond</strong> (<code>&amp;udm=14</code>) pour empêcher Google de générer des résumés IA sur ses serveurs — ce qui retire aussi la calculatrice et la météo Google. Pour conserver ces widgets tout en cachant les résumés IA, passez le <strong>Bloqueur d\'aperçus IA Google</strong> sur <strong>Masquage visuel (Visual Hide)</strong> dans <strong>Paramètres &gt; Navigation</strong>. Pour les définitions, laissez <strong>Carte Dictionnaire native</strong> activée !'
          ]
        },
        'updater-fail-result': {
          title: 'Solution suggérée : Télécharger la mise à jour directement',
          body: [
            'Leef intègre un outil de mise à jour sur Windows et macOS (v1.3.0+). Si la mise à jour échoue ou si vous utilisez l\'AppImage Linux, téléchargez la dernière version depuis notre <a href="downloads">page Téléchargements</a> ou <a href="https://github.com/git-QTech/leef/releases">GitHub Releases</a>.'
          ]
        },
        'already-open-result': {
          title: 'Solution suggérée : Fermer le processus en arrière-plan ou utiliser la version native',
          body: [
            'Vérifiez que toutes les fenêtres Leef sont fermées (Gestionnaire des tâches / Moniteur d\'activité). Assurez-vous également de ne pas exécuter le <code>.exe</code> Windows via Wine/Proton sur macOS ou Linux : téléchargez le <code>.dmg</code> macOS universel ou l\'<code>.AppImage</code> Linux natif.'
          ]
        },
        'smartscreen-result': {
          title: 'Solution suggérée : Contourner Windows SmartScreen',
          body: [
            'Leef étant un projet open source CC0 sans certificat payant, Windows SmartScreen peut afficher « Windows a protégé votre ordinateur ». Cliquez sur <strong>Informations complémentaires</strong> puis <strong>Exécuter quand même</strong>. Vous pouvez vérifier la somme SHA-256 via notre <a href="{docs}installation">guide de vérification</a>.'
          ]
        },
        'gatekeeper-result': {
          title: 'Solution suggérée : Autoriser l\'ouverture dans macOS Gatekeeper',
          body: [
            'Lors du premier lancement, faites un clic droit (ou Contrôle-clic) sur <strong>Leef Browser</strong> dans <strong>Applications</strong> et cliquez sur <strong>Ouvrir</strong>. Si macOS bloque encore l\'app, ouvrez <strong>Réglages Système &gt; Confidentialité et sécurité</strong> puis cliquez sur <strong>Ouvrir quand même</strong>. Les mises à jour suivantes (v1.3.0+) s\'installent ensuite automatiquement sans alerte Gatekeeper.'
          ]
        },
        'autocomplete-result': {
          title: 'Solution suggérée : Activer les suggestions en direct',
          body: [
            'Pour protéger votre vie privée, Leef désactive l\'autocomplétion par défaut afin de ne pas envoyer vos frappes à des serveurs externes. Vous pouvez l\'activer dans <strong>Paramètres &gt; Navigation</strong> (ou <strong>Confidentialité et sécurité</strong>) en activant <strong>Suggestions d\'autocomplétion en direct</strong>.'
          ]
        },
        'ssl-clock-result': {
          title: 'Solution suggérée : Vérifier la date et l\'heure du système',
          body: [
            'Chromium exige une horloge système précise pour valider les certificats HTTPS. Vérifiez dans les réglages de votre système que la date, l\'heure et le fuseau horaire se synchronisent automatiquement.'
          ]
        },
        'search-fallback-result': {
          title: 'Solution suggérée : Mode sans échec automatique du moteur de recherche',
          body: [
            'C\'est une protection volontaire ! Lorsque Google modifie ses scripts de recherche d\'une façon qui provoque un plantage avec le filtrage IA, le <strong>Mode sans échec de recherche</strong> de Leef recharge automatiquement votre requête sur DuckDuckGo pour éviter toute boucle de plantage.'
          ]
        }
      }
    },

    es: {
      langLabel: 'Idioma',
      badge: 'Herramienta de diagnóstico',
      pageTitle: 'Solucionador interactivo',
      pageSubtitle: 'Sigue el asistente a continuación para diagnosticar y resolver los problemas más comunes en Leef Browser.',
      startOver: 'Empezar de nuevo',
      footerPrompt: '¿Sigues teniendo problemas? ¡Estamos encantados de ayudar!',
      footerTicket: 'Abrir ticket en GitHub',
      footerEmail: 'Soporte por correo',
      docsFooterHtml: '¿Sigues teniendo problemas? ¡Estaremos encantados de ayudarte! Abre un <a href="#bug-reporting" style="color: var(--primary-color); text-decoration: underline; font-weight: 700;">ticket en GitHub</a> o escríbenos a <a href="mailto:contact.qtech@proton.me" style="color: var(--primary-color); text-decoration: underline; font-weight: 700;">contact.qtech@proton.me</a>',
      questions: {
        'start': {
          q: '¿Cuál es el problema principal?',
          opts: {
            'installation-issues': 'Tengo problemas para descargar, instalar o actualizar el navegador',
            'site-loading': 'Un sitio web específico no carga o se ve roto',
            'search-privacy': 'Búsqueda, calculadora/diccionario de Google y ajustes de privacidad',
            'video-issues': 'Reproductor de video, DRM de Netflix/Spotify y problemas de audio',
            'performance': 'Rendimiento, memoria e hibernación de pestañas',
            'other-issues': 'Otra cosa / Cierres inesperados o fallos visuales'
          }
        },
        'installation-issues': {
          q: '¿Qué problema de instalación o actualización estás encontrando?',
          opts: {
            'updater-fail-result': 'El actualizador automático integrado no funciona',
            'already-open-result': 'El instalador dice que Leef ya está abierto',
            'smartscreen-result': 'Windows SmartScreen ("Windows protegió tu PC") me bloquea',
            'gatekeeper-result': 'macOS dice que no puede abrir Leef porque es de un desarrollador no identificado'
          }
        },
        'search-privacy': {
          q: '¿Qué comportamiento de búsqueda o privacidad estás viendo?',
          opts: {
            'google-widgets-result': 'Desaparecieron la calculadora, el clima o los conversores de Google',
            'search-fallback-result': 'A veces busco en Google y me redirige a DuckDuckGo',
            'autocomplete-result': 'No aparecen sugerencias de búsqueda en la barra de direcciones al escribir',
            'setup': 'Quiero borrar mis datos de navegación o repetir la configuración inicial'
          }
        },
        'video-issues': {
          q: '¿Qué tipo de problema multimedia estás experimentando?',
          opts: {
            'youtube': 'Los videos de YouTube no se reproducen o se aceleran de forma extraña',
            'drm-result': 'Netflix, Spotify o Disney+ no reproducen contenido protegido',
            'audio': 'La música o el audio se detiene o se entrecorta en segundo plano'
          }
        },
        'other-issues': {
          q: '¿En qué categoría entra el problema?',
          opts: {
            'performance': 'El uso de memoria (RAM) o CPU es demasiado alto',
            'other-issues-visual': 'Fallos visuales, parpadeos o pantallas negras/blancas',
            'other-issues-network': 'Errores de red (ERR_CONNECTION_...)',
            'ssl-clock-result': 'Los sitios muestran advertencias de certificado de seguridad (SSL)',
            'recovery-mode-result': 'El navegador se cierra constantemente o no abre'
          }
        },
        'site-loading': {
          q: '¿Cómo se manifiesta el problema de carga?',
          opts: {
            'adblock-check': 'Faltan elementos en el sitio, el diseño está roto o bloquea el acceso',
            'ssl-clock-result': 'Veo una advertencia de certificado SSL (ej. error de fecha/hora)',
            'other-issues-network': 'Veo una página de error de conexión (ej. ERR_CONNECTION_RESET)'
          }
        },
        'adblock-check': {
          q: '¿Estás usando bloqueo "Completo" (Comprehensive) o protección contra huellas en Leef Labs?',
          opts: {
            'site-loading-yes': 'Sí, el bloqueo completo o la protección contra huellas está activada',
            'site-loading-no': 'No, uso Básico o Ninguno'
          }
        },
        'youtube': {
          q: '¿Qué ocurre exactamente en YouTube?',
          opts: {
            'youtube-blocked': 'El video no se reproduce / Bloqueador de anuncios detectado',
            'youtube-warp': 'El video se reproduce a velocidad 16x o tarda en empezar'
          }
        },
        'audio': {
          q: '¿Ocurre cuando cambias a otra pestaña?',
          opts: {
            'audio-background': 'Sí, la pestaña se suspende o pausa tras unos minutos en segundo plano',
            'audio-random': 'No, el audio se entrecorta o cruje durante la reproducción'
          }
        },
        'performance': {
          q: '¿Sueles tener muchas pestañas abiertas a la vez?',
          opts: {
            'performance-yes': 'Sí, acumulo muchas pestañas',
            'performance-no': 'No, solo unas pocas'
          }
        }
      },
      results: {
        'site-loading-yes': {
          title: 'Solución sugerida: Reducir el bloqueo o los ajustes experimentales de Labs',
          body: [
            'El bloqueo <strong>Completo</strong> (o funciones experimentales como <strong>Stealth User Agent</strong> y <strong>Font Masking</strong> en <strong>Leef Labs</strong>) puede romper sitios estrictos. Prueba cambiar el bloqueador a <strong>Básico</strong> en <strong>Ajustes &gt; Privacidad y seguridad</strong>, o borra las cookies del sitio desde el <strong>Icono del Globo &gt; Borrar cookies del sitio</strong>.',
            '<em>Si esto no lo soluciona, <a href="{docs}bug-reporting">reporta el problema</a> para que podamos mejorar Leef.</em>'
          ]
        },
        'site-loading-no': {
          title: 'Solución sugerida: Borrar cookies del sitio o usar el Modo Recuperación',
          body: [
            'Primero haz clic en el <strong>Icono del Globo &gt; Borrar cookies del sitio</strong> y recarga. Si varios sitios fallan, abre el <a href="{docs}recovery-mode">Modo Recuperación</a> (mantén presionada <strong>Shift</strong> al abrir Leef) y elige <strong>Reset Window</strong> o <strong>Reset Config</strong> (nota: Reset Config también restablece los marcadores).',
            '<em>¿Sigue roto? <a href="{docs}bug-reporting">Contáctanos</a> y te ayudaremos.</em>'
          ]
        },
        'youtube-blocked': {
          title: 'Solución sugerida: Actualizar listas de filtros o cambiar nivel de bloqueo',
          body: [
            'Ve a <strong>Ajustes &gt; Privacidad y seguridad</strong> y pulsa <strong>Actualizar motor y listas</strong>. Si YouTube sigue bloqueando la reproducción, cambia temporalmente el bloqueador de anuncios a <strong>Básico</strong> o <strong>Ninguno</strong>.',
            '<em>¿Sigue sin funcionar? <a href="{docs}bug-reporting">Avísanos</a> para mantener Leef compatible.</em>'
          ]
        },
        'youtube-warp': {
          title: 'Solución sugerida: Desactivar "YouTube Warp Speed" en Leef Labs',
          body: [
            'Probablemente activaste <strong>YouTube Warp Speed</strong> en <strong>Leef Labs</strong> (accesible desde el botón <strong>Labs</strong> en Leef Hub o <strong>Ajustes &gt; Avanzado &gt; Labs</strong>). Acelera los anuncios no omitibles a 16x, lo que puede causar un retraso de 5 a 10 s o afectar la reproducción. Desactívalo y recarga.'
          ]
        },
        'drm-result': {
          title: 'Solución sugerida: Comprobar Widevine CDM y Leef Labs',
          body: [
            'Como Leef no incluye binarios propietarios en su instalador open source, carga automáticamente el módulo firmado de Widevine desde una instalación local de <strong>Google Chrome</strong> o <strong>Microsoft Edge</strong> (o Chromium del sistema en Linux). Asegúrate de tener Chrome o Edge instalado y verifica que <strong>Block DRM Content</strong> esté DESACTIVADO en <strong>Ajustes &gt; Avanzado &gt; Labs</strong>.'
          ]
        },
        'audio-background': {
          title: 'Solución sugerida: Ajustar los límites de actividad en segundo plano',
          body: [
            'Abre <strong>Ajustes &gt; Rendimiento</strong> y desactiva <strong>Límites de actividad en segundo plano</strong> (que suspende pestañas inactivas tras 5 minutos) o aumenta/desactiva el <strong>Limitador de RAM</strong>.',
            '<em>¿Se sigue deteniendo? Abre un <a href="{docs}bug-reporting">ticket</a> o envíanos un correo.</em>'
          ]
        },
        'audio-random': {
          title: 'Solución sugerida: Revisar el Limitador de CPU y Audio Scrambler',
          body: [
            'En <strong>Ajustes &gt; Rendimiento</strong>, comprueba que el <strong>Limitador de CPU</strong> no esté demasiado bajo y prueba desactivar el <strong>Modo Eficiencia</strong>. Si escuchas chasquidos, revisa también <strong>Ajustes &gt; Avanzado &gt; Labs</strong> y desactiva <strong>Audio Scrambler</strong>.'
          ]
        },
        'performance-yes': {
          title: 'Solución sugerida: Activar Modo Eficiencia y limitadores de RAM/CPU',
          body: [
            'Ve a <strong>Ajustes &gt; Rendimiento</strong> y activa el <a href="{docs}efficiency-mode">Modo Eficiencia</a>, mantén activados los <strong>Límites de actividad en segundo plano</strong> y fija un tope en el <strong>Limitador de RAM</strong> (hasta 4000 MB) para hibernar pestañas inactivas automáticamente.'
          ]
        },
        'performance-no': {
          title: 'Solución sugerida: Revisar plugins o reconstruir AppData',
          body: [
            'Si Leef va lento con pocas pestañas, revisa tus plugins activos en el menú <strong>Plugins</strong> de la barra, o inicia el <a href="{docs}recovery-mode">Modo Recuperación</a> (mantén <strong>Shift</strong> al abrir) y usa <strong>Rebuild AppData</strong> para empezar limpio (nota: borra sesiones y datos locales).'
          ]
        },
        'other-issues-visual': {
          title: 'Solución sugerida: Iniciar con <code>--disable-gpu</code> o restablecer ventana',
          body: [
            'Los fallos visuales o parpadeos suelen deberse a conflictos del controlador GPU con Chromium. Prueba abrir Leef desde la terminal con la bandera <code>--disable-gpu</code>, o mantén <strong>Shift</strong> al iniciar para abrir el <a href="{docs}recovery-mode">Modo Recuperación</a> y seleccionar <strong>Reset Window</strong>.'
          ]
        },
        'other-issues-network': {
          title: 'Solución sugerida: Revisar DNS sobre HTTPS, proxy y conexión',
          body: [
            'Los errores de red como <code>ERR_CONNECTION_RESET</code> suelen ser externos o por conflictos de DNS/proxy. Revisa <strong>DNS over HTTPS</strong> y <strong>Proxy</strong> en <strong>Ajustes &gt; Avanzado</strong>. Más información en <a href="{docs}other-issues">Otros problemas comunes</a>.'
          ]
        },
        'recovery-mode-result': {
          title: 'Solución sugerida: Abrir el Modo Recuperación',
          body: [
            'Mantén <strong>Shift</strong> al abrir Leef (o ejecuta con <code>--recovery</code>) para abrir el <a href="{docs}recovery-mode">Modo Recuperación</a>. Allí puedes restablecer la ventana, guardar un registro de diagnóstico limpio (<code>leef-diagnostic.txt</code>), restablecer la configuración o reconstruir AppData.'
          ]
        },
        'setup': {
          title: 'Solución sugerida: Borrar datos o repetir la configuración inicial',
          body: [
            'Ve a <strong>Ajustes &gt; Privacidad y seguridad</strong> y haz clic en <strong>Borrar datos ahora</strong> o <strong>Repetir configuración inicial</strong> para recorrer de nuevo el asistente.'
          ]
        },
        'google-widgets-result': {
          title: 'Solución sugerida: Cambiar el bloqueador de IA a "Ocultamiento visual" o activar el Diccionario nativo',
          body: [
            'Por defecto, Leef usa <strong>Bloqueo profundo</strong> (<code>&amp;udm=14</code>) para que Google nunca genere resúmenes de IA en sus servidores, lo que también quita la calculadora y el clima de Google. Para conservar esos widgets ocultando la IA, cambia el <strong>Bloqueador de Google AI Overview</strong> a <strong>Visual Hide</strong> en <strong>Ajustes &gt; Navegación</strong>. ¡Para definiciones, mantén activada la <strong>Tarjeta de Diccionario nativo</strong>!'
          ]
        },
        'updater-fail-result': {
          title: 'Solución sugerida: Descargar actualización directa',
          body: [
            'Leef incluye actualizador integrado en Windows y macOS (v1.3.0+). Si falla o usas el AppImage de Linux, descarga la última versión directamente en nuestra <a href="downloads">página de Descargas</a> o en <a href="https://github.com/git-QTech/leef/releases">GitHub Releases</a>.'
          ]
        },
        'already-open-result': {
          title: 'Solución sugerida: Cerrar procesos en segundo plano o usar la versión nativa',
          body: [
            'Asegúrate de cerrar todas las ventanas y procesos de Leef en el Administrador de tareas / Monitor de actividad. También verifica que no estés ejecutando el <code>.exe</code> de Windows con Wine/Proton en macOS o Linux: usa el <code>.dmg</code> universal de macOS o el <code>.AppImage</code> de Linux.'
          ]
        },
        'smartscreen-result': {
          title: 'Solución sugerida: Omitir Windows SmartScreen',
          body: [
            'Como Leef es un proyecto de código abierto CC0 sin certificado corporativo de pago, Windows SmartScreen puede mostrar "Windows protegió tu PC". Haz clic en <strong>Más información</strong> y luego en <strong>Ejecutar de todas formas</strong>. Puedes verificar la suma SHA-256 en nuestra <a href="{docs}installation">guía de verificación</a>.'
          ]
        },
        'gatekeeper-result': {
          title: 'Solución sugerida: Permitir apertura en macOS Gatekeeper',
          body: [
            'La primera vez, haz clic derecho (o Control+clic) en <strong>Leef Browser</strong> dentro de <strong>Aplicaciones</strong> y elige <strong>Abrir</strong>. Si macOS sigue bloqueándolo, ve a <strong>Configuración del Sistema &gt; Privacidad y seguridad</strong> y pulsa <strong>Abrir de todos modos</strong>. Las futuras actualizaciones (v1.3.0+) se instalarán automáticamente sin avisos de Gatekeeper.'
          ]
        },
        'autocomplete-result': {
          title: 'Solución sugerida: Activar sugerencias de autocompletado en vivo',
          body: [
            'Para proteger tu privacidad, Leef desactiva las sugerencias en vivo por defecto para no enviar lo que escribes a servidores externos. Puedes activarlas en <strong>Ajustes &gt; Navegación</strong> (o <strong>Privacidad y seguridad</strong>) encendiendo <strong>Sugerencias de autocompletado en vivo</strong>.'
          ]
        },
        'ssl-clock-result': {
          title: 'Solución sugerida: Comprobar fecha y hora del sistema',
          body: [
            'Chromium necesita una hora del sistema exacta para establecer conexiones HTTPS seguras. Comprueba en los ajustes de tu sistema operativo que la fecha, la hora y la zona horaria se sincronicen automáticamente.'
          ]
        },
        'search-fallback-result': {
          title: 'Solución sugerida: Modo seguro automático de motor de búsqueda',
          body: [
            '¡Es una protección esperada! Cuando Google cambia sus scripts de búsqueda y provoca un fallo al filtrar la IA, el <strong>Modo seguro de búsqueda</strong> de Leef recarga automáticamente tu consulta en DuckDuckGo para evitar bucles de cierres.'
          ]
        }
      }
    },

    nl: {
      langLabel: 'Taal',
      badge: 'Diagnosetool',
      pageTitle: 'Interactieve Probleemoplosser',
      pageSubtitle: 'Volg de wizard hieronder om de meest voorkomende problemen in Leef Browser snel te vinden en op te lossen.',
      startOver: 'Opnieuw beginnen',
      footerPrompt: 'Nog steeds problemen? We helpen je graag!',
      footerTicket: 'Open GitHub-ticket',
      footerEmail: 'E-mailondersteuning',
      docsFooterHtml: 'Nog steeds problemen? We helpen je graag! Open een <a href="#bug-reporting" style="color: var(--primary-color); text-decoration: underline; font-weight: 700;">GitHub-ticket</a> of mail ons op <a href="mailto:contact.qtech@proton.me" style="color: var(--primary-color); text-decoration: underline; font-weight: 700;">contact.qtech@proton.me</a>',
      questions: {
        'start': {
          q: 'Wat is het belangrijkste probleem?',
          opts: {
            'installation-issues': 'Ik heb problemen met het downloaden, installeren of updaten van de browser',
            'site-loading': 'Een specifieke website laadt niet of ziet er kapot uit',
            'search-privacy': 'Zoeken, Google-rekenmachine/woordenboek & privacy-instellingen',
            'video-issues': 'Videospeler, Netflix/Spotify DRM & audioproblemen',
            'performance': 'Prestaties, geheugen & slaapstand van tabbladen',
            'other-issues': 'Iets anders / Crashes of grafische fouten'
          }
        },
        'installation-issues': {
          q: 'Welk installatie- of updateprobleem ervaar je?',
          opts: {
            'updater-fail-result': 'De ingebouwde automatische updater werkt niet',
            'already-open-result': 'Het installatieprogramma zegt dat Leef al geopend is',
            'smartscreen-result': 'Windows SmartScreen ("Windows heeft uw pc beschermd") blokkeert mij',
            'gatekeeper-result': 'macOS zegt dat Leef niet geopend kan worden (onbekende ontwikkelaar)'
          }
        },
        'search-privacy': {
          q: 'Welk zoek- of privacygedrag zie je?',
          opts: {
            'google-widgets-result': 'Google-rekenmachine, weer of eenhedenomzetter is verdwenen',
            'search-fallback-result': 'Soms zoek ik op Google en word ik doorgestuurd naar DuckDuckGo',
            'autocomplete-result': 'Zoeksuggesties verschijnen niet in de adresbalk tijdens het typen',
            'setup': 'Ik wil mijn browsegegevens wissen of de eerste installatie opnieuw uitvoeren'
          }
        },
        'video-issues': {
          q: 'Wat voor soort mediaprobleem heb je?',
          opts: {
            'youtube': 'YouTube-video\'s spelen niet af of gaan vreemd snel',
            'drm-result': 'Netflix, Spotify of Disney+ speelt geen beveiligde media af',
            'audio': 'Muziek of audio stopt of hapert op de achtergrond'
          }
        },
        'other-issues': {
          q: 'In welke categorie valt het probleem?',
          opts: {
            'performance': 'Geheugen- of CPU-gebruik is te hoog',
            'other-issues-visual': 'Grafische glitches, flikkeren of zwarte/witte schermen',
            'other-issues-network': 'Netwerkfouten (ERR_CONNECTION_...)',
            'ssl-clock-result': 'Websites tonen beveiligingscertificaatwaarschuwingen (SSL)',
            'recovery-mode-result': 'De browser blijft crashen of opent helemaal niet'
          }
        },
        'site-loading': {
          q: 'Hoe ziet het laadprobleem eruit?',
          opts: {
            'adblock-check': 'De site mist onderdelen, heeft een kapotte lay-out of blokkeert toegang',
            'ssl-clock-result': 'Ik zie een SSL-certificaatwaarschuwing (bijv. datum/tijd-fout)',
            'other-issues-network': 'Ik zie een netwerk- of verbindingsfout (bijv. ERR_CONNECTION_RESET)'
          }
        },
        'adblock-check': {
          q: 'Gebruik je "Uitgebreide" (Comprehensive) advertentieblokkering of Fingerprinting Labs?',
          opts: {
            'site-loading-yes': 'Ja, Uitgebreide blokkering of Fingerprinting Protection staat aan',
            'site-loading-no': 'Nee, ik gebruik Basis of Geen'
          }
        },
        'youtube': {
          q: 'Wat gebeurt er precies op YouTube?',
          opts: {
            'youtube-blocked': 'De video speelt niet af / Adblocker gedetecteerd',
            'youtube-warp': 'De video speelt op 16x snelheid af of start met vertraging'
          }
        },
        'audio': {
          q: 'Gebeurt het wanneer je naar een ander tabblad schakelt?',
          opts: {
            'audio-background': 'Ja, het tabblad pauzeert na een paar minuten op de achtergrond',
            'audio-random': 'Nee, de audio hapert of kraakt tijdens het afspelen'
          }
        },
        'performance': {
          q: 'Heb je meestal veel tabbladen tegelijk openstaan?',
          opts: {
            'performance-yes': 'Ja, ik heb heel veel tabbladen open',
            'performance-no': 'Nee, maar een paar'
          }
        }
      },
      results: {
        'site-loading-yes': {
          title: 'Aanbevolen oplossing: Blokkering of Labs-instellingen iets terugschroeven',
          body: [
            '<strong>Uitgebreide</strong> blokkering (of experimentele opties zoals <strong>Stealth User Agent</strong> en <strong>Font Masking</strong> in <strong>Leef Labs</strong>) kan strenge websites soms breken. Probeer advertentieblokkering op <strong>Basis</strong> te zetten via <strong>Instellingen &gt; Privacy &amp; Beveiliging</strong>, of wis de cookies van de site via het <strong>Wereldbol-icoon &gt; Sitecookies wissen</strong>.',
            '<em>Lost dit het niet op? <a href="{docs}bug-reporting">Meld het probleem</a> zodat we Leef kunnen verbeteren.</em>'
          ]
        },
        'site-loading-no': {
          title: 'Aanbevolen oplossing: Sitecookies wissen of Herstelmodus gebruiken',
          body: [
            'Klik eerst op het <strong>Wereldbol-icoon &gt; Sitecookies wissen</strong> en vernieuw de pagina. Als meerdere sites fouten tonen, open dan de <a href="{docs}recovery-mode">Herstelmodus</a> (houd <strong>Shift</strong> ingedrukt bij het starten van Leef) en kies <strong>Reset Window</strong> of <strong>Reset Config</strong> (let op: Reset Config wist ook bladwijzers).',
            '<em>Nog steeds kapot? <a href="{docs}bug-reporting">Neem contact op</a> en we helpen je verder.</em>'
          ]
        },
        'youtube-blocked': {
          title: 'Aanbevolen oplossing: Filterlijsten vernieuwen of blokkeringsniveau aanpassen',
          body: [
            'Ga naar <strong>Instellingen &gt; Privacy &amp; Beveiliging</strong> en klik op <strong>Engine &amp; lijsten vernieuwen</strong>. Als YouTube nog steeds blokkeert, schakel advertentieblokkering tijdelijk naar <strong>Basis</strong> of <strong>Geen</strong>.',
            '<em>Werkt het nog niet? <a href="{docs}bug-reporting">Laat het ons weten</a>.</em>'
          ]
        },
        'youtube-warp': {
          title: 'Aanbevolen oplossing: Schakel "YouTube Warp Speed" uit in Leef Labs',
          body: [
            'Je hebt waarschijnlijk <strong>YouTube Warp Speed</strong> ingeschakeld in <strong>Leef Labs</strong> (via de knop <strong>Labs</strong> op de Leef Hub of <strong>Instellingen &gt; Geavanceerd &gt; Labs</strong>). Dit spoelt advertenties op 16x snelheid door, wat 5&ndash;10s vertraging kan geven. Zet deze optie uit en herlaad de pagina.'
          ]
        },
        'drm-result': {
          title: 'Aanbevolen oplossing: Controleer Widevine CDM & Labs',
          body: [
            'Omdat Leef geen gesloten software meelevert in het open-source installatiebestand, laadt Leef automatisch de ondertekende Widevine DRM-module vanuit een lokale installatie van <strong>Google Chrome</strong> of <strong>Microsoft Edge</strong> (of systeem-Chromium op Linux). Zorg dat Chrome of Edge geïnstalleerd is en dat <strong>Block DRM Content</strong> UIT staat in <strong>Instellingen &gt; Geavanceerd &gt; Labs</strong>.'
          ]
        },
        'audio-background': {
          title: 'Aanbevolen oplossing: Achtergrondlimieten aanpassen',
          body: [
            'Open <strong>Instellingen &gt; Prestaties</strong> en zet <strong>Beperkingen voor achtergrondactiviteit</strong> UIT (die inactieve tabbladen na 5 minuten pauzeert) of verhoog/schakel je <strong>RAM-begrenzer</strong> uit.',
            '<em>Stopt het nog steeds? Open een <a href="{docs}bug-reporting">ticket</a> of mail ons!</em>'
          ]
        },
        'audio-random': {
          title: 'Aanbevolen oplossing: Controleer CPU-begrenzer & Audio Scrambler',
          body: [
            'Controleer in <strong>Instellingen &gt; Prestaties</strong> of de <strong>CPU-begrenzer</strong> niet te laag staat en probeer <strong>Efficiëntiemodus</strong> uit te zetten. Hoor je licht gekraak? Zet dan ook <strong>Audio Scrambler</strong> uit in <strong>Instellingen &gt; Geavanceerd &gt; Labs</strong>.'
          ]
        },
        'performance-yes': {
          title: 'Aanbevolen oplossing: Efficiëntiemodus & RAM/CPU-begrenzers inschakelen',
          body: [
            'Ga naar <strong>Instellingen &gt; Prestaties</strong> en zet <a href="{docs}efficiency-mode">Efficiëntiemodus</a> aan, laat <strong>Beperkingen voor achtergrondactiviteit</strong> ingeschakeld en stel een <strong>RAM-begrenzer</strong> in (tot 4000 MB) zodat Leef inactieve tabbladen automatisch bevriest.'
          ]
        },
        'performance-no': {
          title: 'Aanbevolen oplossing: Controleer plugins of bouw AppData opnieuw op',
          body: [
            'Is Leef traag met weinig tabbladen? Controleer je actieve plugins in het menu <strong>Plugins</strong> in de werkbalk, of open de <a href="{docs}recovery-mode">Herstelmodus</a> (houd <strong>Shift</strong> ingedrukt bij het starten) en kies <strong>Rebuild AppData</strong> (let op: wist alle lokale gegevens en sessies).'
          ]
        },
        'other-issues-visual': {
          title: 'Aanbevolen oplossing: Start met <code>--disable-gpu</code> of reset het venster',
          body: [
            'Grafische fouten of flikkeringen komen meestal door GPU-driverconflicten met Chromium. Start Leef vanuit de terminal met de vlag <code>--disable-gpu</code>, of houd <strong>Shift</strong> ingedrukt bij het starten voor de <a href="{docs}recovery-mode">Herstelmodus</a> en kies <strong>Reset Window</strong>.'
          ]
        },
        'other-issues-network': {
          title: 'Aanbevolen oplossing: Controleer DNS over HTTPS, proxy & verbinding',
          body: [
            'Netwerkfouten zoals <code>ERR_CONNECTION_RESET</code> liggen meestal buiten de browser of bij DNS/proxy-instellingen. Controleer <strong>DNS over HTTPS</strong> en <strong>Proxy-instellingen</strong> onder <strong>Instellingen &gt; Geavanceerd</strong>. Lees meer bij <a href="{docs}other-issues">Andere veelvoorkomende problemen</a>.'
          ]
        },
        'recovery-mode-result': {
          title: 'Aanbevolen oplossing: Start de Herstelmodus',
          body: [
            'Houd <strong>Shift</strong> ingedrukt terwijl je Leef opent (of start met <code>--recovery</code>) om de <a href="{docs}recovery-mode">Herstelmodus</a> te openen. Daar kun je het venster resetten, een geanonimiseerd logbestand opslaan (<code>leef-diagnostic.txt</code>), de configuratie resetten of AppData opnieuw opbouwen.'
          ]
        },
        'setup': {
          title: 'Aanbevolen oplossing: Gegevens wissen of installatie opnieuw doorlopen',
          body: [
            'Ga naar <strong>Instellingen &gt; Privacy &amp; Beveiliging</strong> en klik op <strong>Gegevens nu wissen</strong> of <strong>Eerste installatie opnieuw uitvoeren</strong>.'
          ]
        },
        'google-widgets-result': {
          title: 'Aanbevolen oplossing: Zet AI-blokkering op "Visual Hide" of schakel het ingebouwde woordenboek in',
          body: [
            'Standaard gebruikt Leef <strong>Deep Block</strong> (<code>&amp;udm=14</code>) zodat Google helemaal geen AI-overzichten genereert — maar dat verwijdert ook Google\'s rekenmachine en weer-widgets. Wil je die widgets behouden terwijl AI verborgen blijft? Zet de <strong>Google AI Overview Blocker</strong> op <strong>Visual Hide</strong> in <strong>Instellingen &gt; Browsen</strong>. Voor woorddefinities houd je de <strong>Native Dictionary Card</strong> AAN!'
          ]
        },
        'updater-fail-result': {
          title: 'Aanbevolen oplossing: Update handmatig downloaden',
          body: [
            'Leef heeft een ingebouwde updater op Windows en macOS (v1.3.0+). Werkt deze niet of gebruik je de Linux AppImage? Download de nieuwste versie rechtstreeks via onze <a href="downloads">Downloadpagina</a> of <a href="https://github.com/git-QTech/leef/releases">GitHub Releases</a>.'
          ]
        },
        'already-open-result': {
          title: 'Aanbevolen oplossing: Sluit achtergrondprocessen of gebruik de native versie',
          body: [
            'Controleer in Taakbeheer / Activiteitenweergave of er nog Leef-processen openstaan. Gebruik op macOS en Linux altijd de native <code>.dmg</code> of <code>.AppImage</code> en niet de Windows <code>.exe</code> via Wine/Proton.'
          ]
        },
        'smartscreen-result': {
          title: 'Aanbevolen oplossing: Windows SmartScreen omzeilen',
          body: [
            'Omdat Leef een gratis CC0 open-sourceproject is zonder betaald certificaat, kan Windows SmartScreen een melding tonen. Klik op <strong>Meer informatie</strong> en vervolgens op <strong>Toch uitvoeren</strong>. Controleer desgewenst eerst de SHA-256-hash via onze <a href="{docs}installation">verificatiegids</a>.'
          ]
        },
        'gatekeeper-result': {
          title: 'Aanbevolen oplossing: Openen toestaan in macOS Gatekeeper',
          body: [
            'Klik bij de eerste keer starten met de rechtermuisknop op <strong>Leef Browser</strong> in <strong>Programma\'s</strong> en kies <strong>Open</strong>. Blokkeert macOS het nog steeds? Ga naar <strong>Systeeminstellingen &gt; Privacy en beveiliging</strong> en klik op <strong>Open toch</strong>. Latere updates (v1.3.0+) worden daarna automatisch zonder Gatekeeper-melding geïnstalleerd.'
          ]
        },
        'autocomplete-result': {
          title: 'Aanbevolen oplossing: Live zoeksuggesties inschakelen',
          body: [
            'Voor jouw privacy staan live zoeksuggesties standaard uit, zodat toetsaanslagen niet naar externe servers worden gestuurd. Je kunt dit aanzetten via <strong>Instellingen &gt; Browsen</strong> (of <strong>Privacy &amp; Beveiliging</strong>) bij <strong>Live Autocomplete Suggestions</strong>.'
          ]
        },
        'ssl-clock-result': {
          title: 'Aanbevolen oplossing: Controleer systeemdatum en -tijd',
          body: [
            'Chromium vereist een nauwkeurige systeemklok voor veilige HTTPS-verbindingen. Controleer in de instellingen van je besturingssysteem of datum, tijd en tijdzone automatisch worden gesynchroniseerd.'
          ]
        },
        'search-fallback-result': {
          title: 'Aanbevolen oplossing: Automatische veilige modus voor zoekmachines',
          body: [
            'Dit is bewuste crashbescherming! Wanneer Google zijn zoekscripts wijzigt waardoor het AI-filter een crash veroorzaakt, laadt Leef\'s <strong>Search Engine Safe Mode</strong> je zoekopdracht automatisch in DuckDuckGo zodat je nooit vastloopt.'
          ]
        }
      }
    },

    de: {
      langLabel: 'Sprache',
      badge: 'Diagnose-Werkzeug',
      pageTitle: 'Interaktive Fehlerbehebung',
      pageSubtitle: 'Folge dem Assistenten unten, um die häufigsten Probleme im Leef Browser schnell zu finden und zu lösen.',
      startOver: 'Neu starten',
      footerPrompt: 'Immer noch Probleme? Wir helfen dir gerne weiter!',
      footerTicket: 'GitHub-Ticket öffnen',
      footerEmail: 'E-Mail-Support',
      docsFooterHtml: 'Immer noch Probleme? Wir helfen gerne! Öffne ein <a href="#bug-reporting" style="color: var(--primary-color); text-decoration: underline; font-weight: 700;">GitHub-Ticket</a> oder schreib uns an <a href="mailto:contact.qtech@proton.me" style="color: var(--primary-color); text-decoration: underline; font-weight: 700;">contact.qtech@proton.me</a>',
      questions: {
        'start': {
          q: 'Was ist das Hauptproblem?',
          opts: {
            'installation-issues': 'Ich habe Probleme beim Herunterladen, Installieren oder Aktualisieren',
            'site-loading': 'Eine bestimmte Website lädt nicht oder sieht fehlerhaft aus',
            'search-privacy': 'Suche, Google-Rechner/Wörterbuch & Datenschutzeinstellungen',
            'video-issues': 'Videoplayer, Netflix/Spotify DRM & Audioprobleme',
            'performance': 'Leistung, Arbeitsspeicher & Tab-Ruhezustand',
            'other-issues': 'Etwas anderes / Abstürze oder Grafikfehler'
          }
        },
        'installation-issues': {
          q: 'Welches Installations- oder Update-Problem tritt auf?',
          opts: {
            'updater-fail-result': 'Der integrierte automatische Updater funktioniert nicht',
            'already-open-result': 'Das Installationsprogramm meldet, dass Leef bereits geöffnet ist',
            'smartscreen-result': 'Windows SmartScreen („Der Computer wurde durch Windows geschützt“) blockiert mich',
            'gatekeeper-result': 'macOS kann Leef wegen eines nicht verifizierten Entwicklers nicht öffnen'
          }
        },
        'search-privacy': {
          q: 'Welches Such- oder Datenschutzverhalten beobachtest du?',
          opts: {
            'google-widgets-result': 'Google-Rechner, Wetter oder Einheitenumrechner sind verschwunden',
            'search-fallback-result': 'Manchmal suche ich bei Google und werde zu DuckDuckGo weitergeleitet',
            'autocomplete-result': 'In der Adressleiste erscheinen beim Tippen keine Suchvorschläge',
            'setup': 'Ich möchte Browserdaten löschen oder die Ersteinrichtung neu starten'
          }
        },
        'video-issues': {
          q: 'Welche Art von Medienproblem tritt auf?',
          opts: {
            'youtube': 'YouTube-Videos spielen nicht ab oder laufen extrem schnell',
            'drm-result': 'Netflix, Spotify oder Disney+ spielen keine geschützten Medien ab',
            'audio': 'Musik oder Audio stoppt oder stottert im Hintergrund'
          }
        },
        'other-issues': {
          q: 'Zu welcher Kategorie gehört das Problem?',
          opts: {
            'performance': 'Arbeitsspeicher- oder CPU-Auslastung ist zu hoch',
            'other-issues-visual': 'Grafikfehler, Flackern oder schwarze/weiße Bildschirme',
            'other-issues-network': 'Netzwerkfehler (ERR_CONNECTION_...)',
            'ssl-clock-result': 'Websites zeigen Sicherheitszertifikatswarnungen (SSL-Fehler)',
            'recovery-mode-result': 'Der Browser stürzt ständig ab oder startet nicht'
          }
        },
        'site-loading': {
          q: 'Wie äußert sich das Ladeproblem?',
          opts: {
            'adblock-check': 'Auf der Seite fehlen Elemente, das Layout ist kaputt oder der Zugriff wird blockiert',
            'ssl-clock-result': 'Ich sehe eine SSL-Zertifikatswarnung (z. B. Datums-/Uhrzeitfehler)',
            'other-issues-network': 'Ich sehe eine Verbindungsfehlerseite (z. B. ERR_CONNECTION_RESET)'
          }
        },
        'adblock-check': {
          q: 'Nutzt du die „Umfassende“ (Comprehensive) Werbeblockierung oder Fingerprinting Labs?',
          opts: {
            'site-loading-yes': 'Ja, Umfassende Blockierung oder Fingerprinting-Schutz ist aktiviert',
            'site-loading-no': 'Nein, ich nutze Basis oder Keine'
          }
        },
        'youtube': {
          q: 'Was passiert genau auf YouTube?',
          opts: {
            'youtube-blocked': 'Das Video spielt nicht ab / Werbeblocker erkannt',
            'youtube-warp': 'Das Video läuft mit 16-facher Geschwindigkeit oder startet verzögert'
          }
        },
        'audio': {
          q: 'Passiert es, wenn du zu einem anderen Tab wechselst?',
          opts: {
            'audio-background': 'Ja, der Tab pausiert nach einigen Minuten im Hintergrund',
            'audio-random': 'Nein, der Ton stottert oder knistert während der Wiedergabe'
          }
        },
        'performance': {
          q: 'Hast du normalerweise viele Tabs gleichzeitig geöffnet?',
          opts: {
            'performance-yes': 'Ja, ich sammle viele Tabs',
            'performance-no': 'Nein, nur ein paar'
          }
        }
      },
      results: {
        'site-loading-yes': {
          title: 'Empfohlene Lösung: Blockierung oder Labs-Schutz reduzieren',
          body: [
            'Die <strong>Umfassende</strong> Blockierung (oder experimentelle Optionen wie <strong>Stealth User Agent</strong> und <strong>Font Masking</strong> in <strong>Leef Labs</strong>) kann strenge Websites gelegentlich stören. Stelle die Werbeblockierung unter <strong>Einstellungen &gt; Datenschutz &amp; Sicherheit</strong> auf <strong>Basis</strong> oder lösche die Cookies der Seite über das <strong>Globus-Symbol &gt; Website-Cookies löschen</strong>.',
            '<em>Hilft das nicht? Bitte <a href="{docs}bug-reporting">melde das Problem</a>, damit wir Leef verbessern können.</em>'
          ]
        },
        'site-loading-no': {
          title: 'Empfohlene Lösung: Cookies löschen oder Wiederherstellungsmodus nutzen',
          body: [
            'Klicke zuerst auf das <strong>Globus-Symbol &gt; Website-Cookies löschen</strong> und lade neu. Falls mehrere Seiten betroffen sind, starte den <a href="{docs}recovery-mode">Wiederherstellungsmodus</a> (<strong>Shift</strong> beim Start von Leef gedrückt halten) und wähle <strong>Reset Window</strong> oder <strong>Reset Config</strong> (Hinweis: Reset Config setzt auch Lesezeichen zurück).',
            '<em>Immer noch defekt? <a href="{docs}bug-reporting">Kontaktiere uns</a> gerne!</em>'
          ]
        },
        'youtube-blocked': {
          title: 'Empfohlene Lösung: Filterlisten aktualisieren oder Stufe wechseln',
          body: [
            'Gehe zu <strong>Einstellungen &gt; Datenschutz &amp; Sicherheit</strong> und klicke auf <strong>Engine &amp; Listen aktualisieren</strong>. Falls YouTube weiterhin blockiert, stelle den Werbeblocker vorübergehend auf <strong>Basis</strong> oder <strong>Keine</strong>.',
            '<em>Klappt es noch nicht? <a href="{docs}bug-reporting">Sag uns Bescheid</a>.</em>'
          ]
        },
        'youtube-warp': {
          title: 'Empfohlene Lösung: „YouTube Warp Speed“ in Leef Labs deaktivieren',
          body: [
            'Du hast vermutlich <strong>YouTube Warp Speed</strong> in <strong>Leef Labs</strong> aktiviert (über den <strong>Labs</strong>-Button im Leef Hub oder <strong>Einstellungen &gt; Erweitert &gt; Labs</strong>). Dies spult nicht überspringbare Werbung mit 16x vor, was 5&ndash;10s Verzögerung verursachen kann. Schalte es aus und lade neu.'
          ]
        },
        'drm-result': {
          title: 'Empfohlene Lösung: Widevine CDM & Labs prüfen',
          body: [
            'Da Leef keine proprietären Dateien im Open-Source-Installer ausliefert, lädt es automatisch das signierte Widevine-DRM-Modul aus einer lokalen Installation von <strong>Google Chrome</strong> oder <strong>Microsoft Edge</strong> (oder System-Chromium unter Linux). Stelle sicher, dass Chrome oder Edge installiert ist und <strong>Block DRM Content</strong> in <strong>Einstellungen &gt; Erweitert &gt; Labs</strong> AUS ist.'
          ]
        },
        'audio-background': {
          title: 'Empfohlene Lösung: Hintergrundaktivitätslimits anpassen',
          body: [
            'Öffne <strong>Einstellungen &gt; Leistung</strong> und schalte <strong>Hintergrundaktivitätslimits</strong> AUS (friert inaktive Tabs nach 5 Minuten ein) oder erhöhe/deaktiviere das <strong>RAM-Limit</strong>.',
            '<em>Stoppt es weiter? Öffne ein <a href="{docs}bug-reporting">Ticket</a> oder schreib uns!</em>'
          ]
        },
        'audio-random': {
          title: 'Empfohlene Lösung: CPU-Limiter & Audio Scrambler prüfen',
          body: [
            'Prüfe unter <strong>Einstellungen &gt; Leistung</strong>, ob der <strong>CPU-Limiter</strong> nicht zu niedrig steht, und schalte testweise den <strong>Effizienzmodus</strong> aus. Bei leichtem Knistern deaktiviere zudem <strong>Audio Scrambler</strong> in <strong>Einstellungen &gt; Erweitert &gt; Labs</strong>.'
          ]
        },
        'performance-yes': {
          title: 'Empfohlene Lösung: Effizienzmodus & RAM/CPU-Limiter aktivieren',
          body: [
            'Aktiviere unter <strong>Einstellungen &gt; Leistung</strong> den <a href="{docs}efficiency-mode">Effizienzmodus</a>, lasse die <strong>Hintergrundaktivitätslimits</strong> an und setze ein <strong>RAM-Limit</strong> (bis 4000 MB), damit inaktive Tabs automatisch eingefroren werden.'
          ]
        },
        'performance-no': {
          title: 'Empfohlene Lösung: Plugins prüfen oder AppData neu aufbauen',
          body: [
            'Ist Leef auch mit wenigen Tabs langsam? Prüfe deine aktiven Plugins im <strong>Plugins</strong>-Menü der Symbolleiste oder starte den <a href="{docs}recovery-mode">Wiederherstellungsmodus</a> (<strong>Shift</strong> beim Start gedrückt halten) und wähle <strong>Rebuild AppData</strong> (Hinweis: löscht alle lokalen Sitzungen und Daten).'
          ]
        },
        'other-issues-visual': {
          title: 'Empfohlene Lösung: Mit <code>--disable-gpu</code> starten oder Fenster zurücksetzen',
          body: [
            'Grafikfehler oder Flackern entstehen meist durch GPU-Treiberkonflikte mit Chromium. Starte Leef über das Terminal mit dem Flag <code>--disable-gpu</code> oder öffne mit gedrückter <strong>Shift</strong>-Taste den <a href="{docs}recovery-mode">Wiederherstellungsmodus</a> und wähle <strong>Reset Window</strong>.'
          ]
        },
        'other-issues-network': {
          title: 'Empfohlene Lösung: DNS over HTTPS, Proxy & Verbindung prüfen',
          body: [
            'Netzwerkfehler wie <code>ERR_CONNECTION_RESET</code> sind meist extern oder auf DNS-/Proxy-Konflikte zurückzuführen. Prüfe <strong>DNS over HTTPS</strong> und <strong>Proxy-Einstellungen</strong> unter <strong>Einstellungen &gt; Erweitert</strong>. Mehr unter <a href="{docs}other-issues">Weitere häufige Probleme</a>.'
          ]
        },
        'recovery-mode-result': {
          title: 'Empfohlene Lösung: Wiederherstellungsmodus starten',
          body: [
            'Halte beim Öffnen von Leef <strong>Shift</strong> gedrückt (oder starte mit <code>--recovery</code>), um den <a href="{docs}recovery-mode">Wiederherstellungsmodus</a> zu öffnen. Dort kannst du das Fenster zurücksetzen, ein bereinigtes Diagnoseprotokoll (<code>leef-diagnostic.txt</code>) speichern, die Konfiguration zurücksetzen oder AppData neu aufbauen.'
          ]
        },
        'setup': {
          title: 'Empfohlene Lösung: Daten löschen oder Ersteinrichtung wiederholen',
          body: [
            'Gehe zu <strong>Einstellungen &gt; Datenschutz &amp; Sicherheit</strong> und klicke auf <strong>Daten jetzt löschen</strong> oder <strong>Ersteinrichtung wiederholen</strong>.'
          ]
        },
        'google-widgets-result': {
          title: 'Empfohlene Lösung: KI-Blocker auf „Visual Hide“ stellen oder Natives Wörterbuch nutzen',
          body: [
            'Standardmäßig nutzt Leef <strong>Deep Block</strong> (<code>&amp;udm=14</code>), damit Google gar keine KI-Übersichten generiert — was auch Google-Rechner und Wetter-Widgets entfernt. Um diese Widgets zu behalten und KI dennoch auszublenden, stelle den <strong>Google AI Overview Blocker</strong> unter <strong>Einstellungen &gt; Surfen</strong> auf <strong>Visual Hide</strong>. Für Definitionen lasse die <strong>Native Dictionary Card</strong> aktiviert!'
          ]
        },
        'updater-fail-result': {
          title: 'Empfohlene Lösung: Update direkt herunterladen',
          body: [
            'Leef enthält einen integrierten Updater für Windows und macOS (v1.3.0+). Falls er fehlschlägt oder du das Linux AppImage nutzt, lade die neueste Version direkt von unserer <a href="downloads">Download-Seite</a> oder von <a href="https://github.com/git-QTech/leef/releases">GitHub Releases</a>.'
          ]
        },
        'already-open-result': {
          title: 'Empfohlene Lösung: Hintergrundprozesse schließen oder native Version nutzen',
          body: [
            'Prüfe im Task-Manager bzw. der Aktivitätsanzeige, ob noch Leef-Prozesse laufen. Nutze unter macOS und Linux unbedingt die native <code>.dmg</code> oder <code>.AppImage</code> statt der Windows-<code>.exe</code> über Wine/Proton.'
          ]
        },
        'smartscreen-result': {
          title: 'Empfohlene Lösung: Windows SmartScreen umgehen',
          body: [
            'Da Leef ein kostenloses CC0-Open-Source-Projekt ohne teures Entwicklerzertifikat ist, zeigt Windows SmartScreen möglicherweise eine Warnung. Klicke auf <strong>Weitere Informationen</strong> und dann auf <strong>Trotzdem ausführen</strong>. Du kannst die SHA-256-Prüfsumme vorher über unsere <a href="{docs}installation">Verifizierungsanleitung</a> prüfen.'
          ]
        },
        'gatekeeper-result': {
          title: 'Empfohlene Lösung: In macOS Gatekeeper zulassen',
          body: [
            'Klicke beim ersten Start mit der rechten Maustaste auf <strong>Leef Browser</strong> im Ordner <strong>Programme</strong> und wähle <strong>Öffnen</strong>. Blockiert macOS die App weiter, öffne <strong>Systemeinstellungen &gt; Datenschutz &amp; Sicherheit</strong> und klicke auf <strong>Dennoch öffnen</strong>. Künftige Updates (v1.3.0+) installiert der native macOS-Updater automatisch ohne Gatekeeper-Meldung.'
          ]
        },
        'autocomplete-result': {
          title: 'Empfohlene Lösung: Live-Suchvorschläge aktivieren',
          body: [
            'Zu deinem Schutz deaktiviert Leef Live-Suchvorschläge standardmäßig, damit beim Tippen nichts an externe Server gesendet wird. Du kannst sie unter <strong>Einstellungen &gt; Surfen</strong> (oder <strong>Datenschutz &amp; Sicherheit</strong>) bei <strong>Live Autocomplete Suggestions</strong> einschalten.'
          ]
        },
        'ssl-clock-result': {
          title: 'Empfohlene Lösung: Systemdatum und -uhrzeit prüfen',
          body: [
            'Chromium benötigt eine genaue Systemzeit für sichere HTTPS-Verbindungen. Prüfe in den Systemeinstellungen, ob Datum, Uhrzeit und Zeitzone automatisch synchronisiert werden.'
          ]
        },
        'search-fallback-result': {
          title: 'Empfohlene Lösung: Automatischer Suchmaschinen-Schutzmodus',
          body: [
            'Das ist gewollter Absturzschutz! Wenn Google seine Suchskripte so ändert, dass sie beim Filtern der KI-Übersicht einen Absturz auslösen, lädt Leefs <strong>Search Engine Safe Mode</strong> deine Anfrage automatisch bei DuckDuckGo neu.'
          ]
        }
      }
    }
  };

  function normalizeLang(raw) {
    if (!raw) return null;
    const base = String(raw).toLowerCase().trim().split(/[-_]/)[0];
    return TRANSLATIONS[base] ? base : null;
  }

  function detectInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = normalizeLang(params.get('lang'));
      if (fromUrl) return fromUrl;
    } catch (e) {}

    try {
      const saved = normalizeLang(localStorage.getItem('leef_troubleshooter_lang'));
      if (saved) return saved;
    } catch (e) {}

    const navLang = normalizeLang(navigator.language || (navigator.languages && navigator.languages[0]));
    return navLang || 'en';
  }

  function initTroubleshooterI18n() {
    const wizard = document.getElementById('troubleshooter-wizard');
    if (!wizard) return;

    const isDocsPage = Boolean(document.getElementById('installation'));
    const docsPrefix = isDocsPage ? '#' : 'docs#';

    // Build and insert the language bar at the top of the wizard container
    const langBar = document.createElement('div');
    langBar.className = 'troubleshooter-lang-bar';
    langBar.innerHTML = `
      <span class="troubleshooter-lang-label">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="2" y1="12" x2="22" y2="12"></line>
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
        </svg>
        <span id="ts-lang-label-text">Language</span>
      </span>
      <div class="troubleshooter-lang-pills" role="group" aria-label="Troubleshooter language">
        ${LANGUAGES.map(l => `<button type="button" class="troubleshooter-lang-btn" data-ts-lang="${l.code}" aria-pressed="false">${l.label}</button>`).join('')}
      </div>
    `;
    wizard.insertBefore(langBar, wizard.firstChild);

    function applyLang(langCode) {
      const code = TRANSLATIONS[langCode] ? langCode : 'en';
      const dict = TRANSLATIONS[code];

      // Update active pill states
      langBar.querySelectorAll('.troubleshooter-lang-btn').forEach(btn => {
        const active = btn.getAttribute('data-ts-lang') === code;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      const labelEl = document.getElementById('ts-lang-label-text');
      if (labelEl) labelEl.textContent = dict.langLabel;

      // Update standalone troubleshooter page header & footer if present
      if (!isDocsPage) {
        const badgeEl = document.querySelector('.troubleshooter-header .pill-beta');
        const h1El = document.querySelector('.troubleshooter-header h1');
        const subEl = document.querySelector('.troubleshooter-header p');
        if (badgeEl) badgeEl.textContent = dict.badge;
        if (h1El) h1El.textContent = dict.pageTitle;
        if (subEl) subEl.textContent = dict.pageSubtitle;

        const footerPrompt = document.querySelector('.troubleshooter-footer > div:first-child');
        const footerLinks = document.querySelectorAll('.troubleshooter-footer a');
        if (footerPrompt) footerPrompt.textContent = dict.footerPrompt;
        if (footerLinks[0]) footerLinks[0].textContent = dict.footerTicket;
        if (footerLinks[1]) footerLinks[1].textContent = dict.footerEmail;
      } else {
        const docsFooter = document.querySelector('#troubleshooter .troubleshooter-footer');
        if (docsFooter) docsFooter.innerHTML = dict.docsFooterHtml;
      }

      // Translate every question step in place
      Object.entries(dict.questions).forEach(([stepId, data]) => {
        const stepEl = wizard.querySelector(`.troubleshooter-step[data-step="${stepId}"]`);
        if (!stepEl) return;
        const qEl = stepEl.querySelector('.troubleshooter-question');
        if (qEl) qEl.textContent = data.q;

        stepEl.querySelectorAll('.troubleshooter-btn').forEach(btn => {
          const next = btn.getAttribute('data-next');
          if (next && data.opts[next]) {
            btn.textContent = data.opts[next];
          }
        });
      });

      // Translate every result step in place
      Object.entries(dict.results).forEach(([stepId, data]) => {
        const stepEl = wizard.querySelector(`.troubleshooter-step[data-step="${stepId}"]`);
        if (!stepEl) return;
        const resultEl = stepEl.querySelector('.troubleshooter-result');
        if (resultEl) {
          const paragraphsHtml = data.body
            .map((p, idx) => {
              const resolved = p.replace(/\{docs\}/g, docsPrefix);
              return idx === 0
                ? `<p>${resolved}</p>`
                : `<p style="margin-top: 1rem; opacity: 0.85;">${resolved}</p>`;
            })
            .join('');
          resultEl.innerHTML = `<h5>${data.title}</h5>${paragraphsHtml}`;
        }
        const resetBtn = stepEl.querySelector('.troubleshooter-reset');
        if (resetBtn) resetBtn.textContent = dict.startOver;
      });
    }

    langBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.troubleshooter-lang-btn');
      if (!btn) return;
      const chosen = btn.getAttribute('data-ts-lang');
      try { localStorage.setItem('leef_troubleshooter_lang', chosen); } catch (err) {}
      applyLang(chosen);
    });

    applyLang(detectInitialLang());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTroubleshooterI18n);
  } else {
    initTroubleshooterI18n();
  }
})();
