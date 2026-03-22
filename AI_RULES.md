# AI Development Rules - Live Captioner

## Tech Stack
- **Framework**: React 18 with Vite for fast builds and HMR.
- **Language**: TypeScript for strict type safety and better IDE support.
- **State Management**: Zustand with `persist` middleware for global state (captions, settings, recording status).
- **Styling**: Tailwind CSS for utility-first, responsive design.
- **Icons**: Lucide-React for a consistent and lightweight icon set.
- **STT Engine**: Deepgram SDK (v5+) for professional-grade real-time transcription.
- **Fallback STT**: Web Speech API (Browser) for native, no-cost speech recognition.
- **UI Components**: Shadcn/UI (Radix UI) for accessible and customizable interface elements.
- **Utilities**: Custom hooks and providers for abstracting Speech-to-Text logic.

## Library Usage Rules

### 1. State Management (Zustand)
- Use **Zustand** for all global application state.
- Always use the `persist` middleware for `settingsStore` and `captionStore` to ensure data survives page refreshes.
- Keep store actions co-located within the store definition.

### 2. UI & Styling
- Use **Tailwind CSS** for all layout and component styling.
- Prefer **Shadcn/UI** components for complex elements like Modals, Selects, and Buttons.
- Ensure all designs are **responsive** and work well on mobile and desktop.
- Use **Lucide-React** for all iconography.

### 3. Speech-to-Text (STT)
- Follow the **Provider Pattern**: All STT logic must implement the `SttProvider` interface found in `src/types/stt.ts`.
- New providers should be added to `src/hooks/providers/`.
- Use the `useStt` hook to orchestrate provider switching.

### 4. File Structure
- **Components**: Small, focused components in `src/components/`.
- **Hooks**: Logic abstraction in `src/hooks/`.
- **Stores**: State definitions in `src/stores/`.
- **Utils**: Pure helper functions (like text formatting or exporting) in `src/utils/`.

### 5. Best Practices
- **No Markdown Code Blocks**: Always use `<dyad-write>` for code changes.
- **Type Safety**: Avoid `any` types; define interfaces for all data structures, especially for STT transcripts.
- **Performance**: Use `React.memo` or `useMemo` only when performance bottlenecks are identified.
- **Cleanup**: Always implement cleanup logic in `useEffect` or provider `cleanup` methods to stop microphone streams and close WebSockets.