/**
 * AI-Civic Platform - Language Switcher Compatibility Layer
 * Forwards to frontend/static/lang.js
 */
(function() {
    if (!window.switchCivicLanguage) {
        var s = document.createElement('script');
        s.src = '/static/lang.js';
        document.head.appendChild(s);
    }
})();
