import { useEffect, useRef, useState } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';

if (typeof window !== 'undefined' && typeof Node === 'function' && Node.prototype) {
    const origRemove = Node.prototype.removeChild;
    Node.prototype.removeChild = function (child) {
        if (child.parentNode !== this) return child;
        return origRemove.apply(this, arguments);
    };
    const origInsert = Node.prototype.insertBefore;
    Node.prototype.insertBefore = function (newNode, refNode) {
        if (refNode && refNode.parentNode !== this) return newNode;
        return origInsert.apply(this, arguments);
    };
}

const STORAGE_KEY = 'dashboard-lang';
const SOURCE_LANG = 'ar'; // اللغة الأصلية للموقع (ثابتة ومش بتتترجم)
const DEFAULT_LANG = SOURCE_LANG;

const LANGUAGES = [
    { code: 'ar', label: 'العربية', short: 'AR', dir: 'rtl' },
    { code: 'en', label: 'English', short: 'EN', dir: 'ltr' },
    { code: 'hi', label: 'हिन्दी', short: 'HI', dir: 'ltr' }
];

const LANG_CODES = LANGUAGES.map((l) => l.code);
const TARGET_CODES = LANG_CODES.filter((c) => c !== SOURCE_LANG);

function readStoredLang() {
    try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        return LANG_CODES.includes(stored) ? stored : DEFAULT_LANG;
    } catch (error) {
        return DEFAULT_LANG;
    }
}

function storeLang(targetLang) {
    try {
        window.localStorage.setItem(STORAGE_KEY, targetLang);
    } catch (error) {
        return;
    }
}

function clearTranslateCookie() {
    const host = window.location.hostname;
    const expired = 'expires=Thu, 01 Jan 1970 00:00:00 GMT';
    document.cookie = `googtrans=; path=/; ${expired}`;
    document.cookie = `googtrans=; path=/; domain=${host}; ${expired}`;
    document.cookie = `googtrans=; path=/; domain=.${host}; ${expired}`;
}

function setTranslateCookie(targetLang) {
    const host = window.location.hostname;
    const value = `/${SOURCE_LANG}/${targetLang}`;
    document.cookie = `googtrans=${value}; path=/`;
    document.cookie = `googtrans=${value}; path=/; domain=${host}`;
}

function applyPageDirection(targetLang) {
    const item = LANGUAGES.find((l) => l.code === targetLang) || LANGUAGES[0];
    document.documentElement.dir = item.dir;
    document.documentElement.lang = targetLang;
}

function loadGoogleTranslate() {
    if (!document.getElementById('gt-hidden-wrapper')) {
        const wrapper = document.createElement('div');
        wrapper.id = 'gt-hidden-wrapper';
        wrapper.style.display = 'none';
        wrapper.setAttribute('translate', 'no');
        document.body.appendChild(wrapper);
    }

    if (!document.getElementById('gtranslate-script')) {
        window.gtranslateSettings = {
            default_language: SOURCE_LANG, // المصدر عربي مش auto
            languages: TARGET_CODES, // اللغات الهدف بس (من غير العربي)
            wrapper_selector: '#gt-hidden-wrapper',
            detect_browser_language: false,
            auto_switch: false
        };

        const script = document.createElement('script');
        script.id = 'gtranslate-script';
        script.src = 'https://cdn.gtranslate.net/widgets/latest/dropdown.js';
        script.async = true;
        document.body.appendChild(script);
    }
}

export default function LanguageSwitcher({ className = '' }) {
    const [lang, setLang] = useState(DEFAULT_LANG);
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const initialLang = readStoredLang();
        setLang(initialLang);
        applyPageDirection(initialLang);

        // عربي = الأصل: مفيش ترجمة ولا سكريبت ولا كوكي
        if (initialLang === SOURCE_LANG) {
            clearTranslateCookie();
            return;
        }

        setTranslateCookie(initialLang);
        loadGoogleTranslate();

        let tries = 0;
        const timer = setInterval(() => {
            tries += 1;
            const ready =
                typeof window.doGTranslate === 'function' &&
                document.querySelector('.goog-te-combo');

            if (ready) {
                clearInterval(timer);
                window.doGTranslate(`${SOURCE_LANG}|${initialLang}`);
            } else if (tries > 40) {
                clearInterval(timer);
            }
        }, 250);

        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        const handleEsc = (e) => {
            if (e.key === 'Escape') setOpen(false);
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEsc);
        };
    }, []);

    const selectLanguage = (targetLang) => {
        setOpen(false);
        if (targetLang === lang) return;

        setLang(targetLang);
        storeLang(targetLang);
        applyPageDirection(targetLang);

        // الرجوع للعربي: امسح الترجمة وحمّل الصفحة الأصلية كما هي
        if (targetLang === SOURCE_LANG) {
            clearTranslateCookie();
            window.location.reload();
            return;
        }

        // من عربي أو من لغة تانية لـ لغة مترجمة
        setTranslateCookie(targetLang);

        if (typeof window.doGTranslate === 'function') {
            window.doGTranslate(`${SOURCE_LANG}|${targetLang}`);
        } else {
            // السكريبت لسه متحملش (كنا على عربي) → reload هيحمله بالكوكي الجديد
            window.location.reload();
        }
    };

    const currentObj = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

    return (
        <div
            ref={dropdownRef}
            translate="no"
            className={`notranslate relative inline-block text-start ${className}`}
        >
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
                aria-haspopup="listbox"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-sm font-medium hover:opacity-80 transition cursor-pointer"
            >
                <Globe className="w-4 h-4 shrink-0" />
                <span>{currentObj.label}</span>
                <ChevronDown
                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                />
            </button>

            {open && (
                <div
                    role="listbox"
                    className="absolute z-50 py-1 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg end-0 w-36"
                >
                    {LANGUAGES.map((item) => {
                        const active = item.code === lang;
                        return (
                            <button
                                key={item.code}
                                type="button"
                                role="option"
                                aria-selected={active}
                                onClick={() => selectLanguage(item.code)}
                                className={`w-full flex items-center justify-between px-3 py-2 text-sm transition cursor-pointer ${active ? 'font-semibold bg-black/5' : 'hover:bg-black/5'}`}
                            >
                                <span>{item.label}</span>
                                {active && <Check className="w-4 h-4 shrink-0" />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}