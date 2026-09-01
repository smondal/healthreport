# i18n Implementation Guide

## Overview
The app now uses a React Context-based i18n system that supports English, Hindi, and Bengali.

## How to Use

### 1. In Any Component
```typescript
'use client';

import { useI18n } from '@/lib/I18nContext';

export default function MyComponent() {
  const { t, language, setLanguage } = useI18n();

  return (
    <div>
      <h1>{t('hello')}</h1>
      <p>Current language: {language}</p>
      <button onClick={() => setLanguage('hindi')}>हिंदी</button>
    </div>
  );
}
```

### 2. Available Functions

- `t(key)` - Translate a key to current language
  ```typescript
  t('dietPlan') // Returns translated text
  ```

- `language` - Get current language code
  ```typescript
  console.log(language) // 'english', 'hindi', or 'bengali'
  ```

- `setLanguage(lang)` - Change language
  ```typescript
  setLanguage('bengali') // Switches language instantly
  ```

- `isLoaded` - Check if i18n is initialized
  ```typescript
  if (!isLoaded) return <LoadingSpinner />
  ```

## Adding New Translations

1. Open `/web/lib/translations.ts`
2. Add key to all three language objects:
   ```typescript
   english: {
     newFeature: 'New Feature'
   },
   hindi: {
     newFeature: 'नई सुविधा'
   },
   bengali: {
     newFeature: 'নতুন বৈশিষ্ট্য'
   }
   ```

3. Use in component:
   ```typescript
   <h2>{t('newFeature')}</h2>
   ```

## Available Keys

See `/web/lib/translations.ts` for all 80+ translation keys including:
- Navigation & Auth
- Home Page
- Dashboard
- Report Upload & Details
- Diet Plan
- Profile & Settings
- Common UI elements

## Language Switching

When user changes language via LanguageSelector:
1. Language is updated in context
2. ALL components using `useI18n()` re-render automatically
3. localStorage is updated for persistence
4. Backend is notified (optional)

## No More Issues!

✅ Instant language switching  
✅ No API calls needed  
✅ Works offline  
✅ Proper React patterns  
✅ Auto-persists to localStorage
