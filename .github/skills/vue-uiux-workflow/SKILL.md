---
name: vue-uiux-workflow
description: 'Vue.js UI/UX development workflow for SimasApp. Use for creating components, implementing layouts, maintaining design consistency, and ensuring accessibility and responsiveness. Covers design tokens, component patterns, layout selection, and quality checks.'
argument-hint: 'Feature name or component type (e.g., "user dashboard", "payment form")'
---

# Vue UI/UX Workflow

## When to Use

- Creating new Vue components or pages
- Implementing new features with UI requirements
- Refactoring or improving design consistency
- Building responsive, accessible layouts
- Ensuring brand compliance across layouts (Admin, Auth, Client, Public)

## Core Principles

1. **Design Token Consistency**: Use `assets/styles/tokens.css` for colors, spacing, typography
2. **Component Reusability**: Leverage shared components (`SButton`, `SInput`, `SBadge`, `SLoader`) before building new ones
3. **Responsive Design**: Mobile-first approach; test across breakpoints
4. **Accessibility**: WCAG 2.1 AA compliance (semantic HTML, ARIA labels, keyboard navigation)
5. **Type Safety**: Use TypeScript interfaces from `src/types/` to define props and state
6. **Layout Matching**: Choose appropriate layout (`AdminLayout`, `AuthLayout`, `ClientLayout`, `PublicLayout`)

## Procedure

### Phase 1: Design & Planning

1. **Define the Feature**
   - What is the user goal? (Sign up, view dashboard, make payment)
   - What layout type fits? (Public, Auth, Client, Admin)
   - Mobile-first: What's the mobile experience first?

2. **Check Design Tokens** — Reference `frontend/src/assets/styles/tokens.css`
   - Colors (primary, secondary, success, warning, error, neutral)
   - Spacing scale (4px base unit)
   - Typography (font sizes, weights, line heights)
   - Shadows, borders, transitions

3. **Audit Existing Components** — Check `frontend/src/components/`
   - `SButton`: For actions (use `variant`, `size`, `disabled`)
   - `SInput`: For text/email/password fields
   - `SBadge`: For status badges and labels
   - `SLoader`: For loading states
   - Layout components: `PublicHeader`, `PublicFooter`, etc.
   - Decide: build new component or compose existing ones?

4. **Create TypeScript Types** — Add to `frontend/src/types/index.ts`
   ```typescript
   export interface FeatureName {
     id: string;
     name: string;
     status: 'pending' | 'active' | 'inactive';
   }
   ```

### Phase 2: Component Structure

5. **Choose Component Pattern**
   - **Presentational**: Dumb component that receives props, renders UI
   - **Smart**: Connected to store/API, manages local state
   - Use `.vue` single-file components with `<script setup>`
   ```vue
   <script setup lang="ts">
   import { ref } from 'vue';
   import type { FeatureName } from '@/types';
   
   interface Props {
     data: FeatureName;
     loading?: boolean;
   }
   
   const props = withDefaults(defineProps<Props>(), {
     loading: false,
   });
   
   const emit = defineEmits<{ select: [id: string] }>();
   </script>
   ```

6. **Build Template with Accessibility**
   - Use semantic HTML (`<header>`, `<main>`, `<section>`, `<button>`, `<nav>`)
   - Add ARIA labels: `aria-label`, `aria-describedby`, `aria-hidden`
   - Keyboard navigation: `:focus` states, tab order
   - Color contrast: Ensure text meets WCAG AA (4.5:1 for normal text)
   ```vue
   <template>
     <section aria-label="Feature name section">
       <h2>Title</h2>
       <SButton 
         :disabled="loading"
         aria-label="Save changes"
         @click="handleSave"
       >
         Save
       </SButton>
     </section>
   </template>
   ```

7. **Style with Tokens & CSS**
   - Import tokens: `@import '@/assets/styles/tokens.css'`
   - Use CSS variables: `var(--color-primary)`, `var(--spacing-2)`
   - Write scoped styles: `<style scoped>`
   - Mobile-first media queries: `@media (min-width: 768px) { }`
   ```vue
   <style scoped>
   .container {
     padding: var(--spacing-2);
     color: var(--color-text);
   }
   
   @media (min-width: 768px) {
     .container {
       padding: var(--spacing-4);
     }
   }
   </style>
   ```

### Phase 3: Layout Integration

8. **Select and Apply Layout**
   - `PublicLayout`: Unauthenticated landing pages
   - `AuthLayout`: Login/Register pages
   - `ClientLayout`: Authenticated client views
   - `AdminLayout`: Admin-only views
   - Define in router: `meta: { layout: 'admin' }` or wrap in layout component

9. **Add Navigation Integration**
   - Create route in `frontend/src/router/index.ts`
   - Use correct path prefix (`/admin/`, `/client/`, etc.)
   - Add guard: `meta: { requiresAuth: true, roles: ['admin'] }` if needed
   ```typescript
   {
     path: '/admin/users',
     component: () => import('@/views/admin/AdminUsersView.vue'),
     meta: { requiresAuth: true, roles: ['admin'], layout: 'admin' }
   }
   ```

### Phase 4: State Management

10. **Connect to Pinia Store** (if needed)
    - Use `src/stores/auth.store.ts` for user context
    - Create feature-specific store: `src/stores/feature.store.ts`
    - Fetch data via services: `src/services/api.ts` (auto-injects JWT)
    ```typescript
    import { useAuthStore } from '@/stores/auth.store';
    import { api } from '@/services/api';
    
    const authStore = useAuthStore();
    const data = await api.get('/api/feature');
    ```

### Phase 5: Quality Checks

11. **Responsive Testing**
    - [ ] Mobile (375px width)
    - [ ] Tablet (768px width)
    - [ ] Desktop (1024px+ width)
    - [ ] Orientation: portrait & landscape
    - [ ] Touch targets: ≥44px height/width on mobile

12. **Accessibility Audit**
    - [ ] Keyboard navigation works (Tab, Shift+Tab, Enter)
    - [ ] All interactive elements have labels
    - [ ] Color contrast ≥4.5:1 (use contrast checker)
    - [ ] Form fields linked to labels: `<label for="id">`
    - [ ] Semantic HTML: no divs where buttons/buttons/headers belong
    - [ ] Focus visible: `:focus` state clearly visible
    - [ ] Screen reader test: VoiceOver (Mac), NVDA (Windows)

13. **Design Consistency Check**
    - [ ] Colors match `tokens.css` (no hardcoded hex codes)
    - [ ] Spacing uses 4px multiples: 8px, 12px, 16px, 24px, etc.
    - [ ] Typography matches design system (font size, weight, line height)
    - [ ] Component variants used correctly (SButton types, SInput states)
    - [ ] Layout matches chosen pattern (header, sidebar, footer alignment)

14. **Performance Check**
    - [ ] No unused imports
    - [ ] Lazy load heavy routes: `() => import('@/views/...')`
    - [ ] Images optimized or lazy-loaded
    - [ ] No console errors or warnings
    - [ ] TypeScript strict mode: no `any` types

15. **Cross-browser Testing**
    - [ ] Chrome/Chromium
    - [ ] Firefox
    - [ ] Safari (iOS if mobile)
    - [ ] Edge (Windows)

## Decision Tree

**Starting a new feature?**
- Is it admin-only? → Use `AdminLayout` + admin guard
- Is it public? → Use `PublicLayout`
- Is it authenticated? → Use `ClientLayout` or `AuthLayout`

**Need a visual element?**
- Button action? → Use `SButton`
- Text input? → Use `SInput`
- Status display? → Use `SBadge`
- Loading? → Use `SLoader`
- None fit? → Create new component with design token props

**Styling approach?**
- One-off styles? → Scoped `<style>`
- Reusable styles? → Add utility class to `base.css`
- Layout style? → Modify layout component

## File Locations Reference

| Purpose | Path |
|---------|------|
| Components | `frontend/src/components/` + subdirs |
| Pages/Views | `frontend/src/views/` + subdirs |
| Layouts | `frontend/src/layouts/` |
| Design Tokens | `frontend/src/assets/styles/tokens.css` |
| Base Styles | `frontend/src/assets/styles/base.css` |
| Type Definitions | `frontend/src/types/index.ts` |
| Pinia Stores | `frontend/src/stores/` |
| Services (API) | `frontend/src/services/` |
| Router Config | `frontend/src/router/index.ts` |

## Example Prompt to Use This Skill

> `/vue-uiux-workflow admin user table`
> 
> Create an admin panel table for viewing users with columns: ID, email, role, status, actions. Should have delete/edit buttons, be responsive, and follow accessibility standards.

## Related Skills & Customizations

- **Form Validation Skill** (next): Centralized validation patterns for forms
- **Component Library Skill** (next): Guidelines for contributing to shared UI components
- **Testing Skill** (next): Unit and visual testing for Vue components
