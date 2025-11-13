# the-CloudSpace Design Guidelines

## Design Approach
**Glassmorphism Style** with black/dark theme foundation, utilizing frosted glass effects, transparency, and backdrop blur for a modern, unique aesthetic.

## Core Visual Language

### Glassmorphism Implementation
- **Frosted Glass Effects**: All primary UI cards, panels, and containers use backdrop-filter: blur() with transparency
- **Transparency Levels**: Use RGBA colors with alpha values between 0.1-0.3 for glass elements
- **Borders**: Subtle 1px light borders on all glass components (use rgba(255, 255, 255, 0.1-0.2))
- **Layering**: Create depth through overlapping translucent elements
- **Reflections**: Subtle light reflections and shadows on glass surfaces

### Color System
- **Background**: Colorful gradients (purple-to-blue, pink-to-orange, teal-to-purple combinations)
- **Glass Elements**: Translucent overlays on gradient backgrounds using rgba with backdrop-blur
- **Text**: High contrast white/light text on glass elements for readability
- **Accents**: Vibrant colors that complement the gradient background
- **Ensure color harmony**: All colors must work cohesively together

## Typography
- **Primary Font**: Modern sans-serif via Google Fonts (e.g., Inter, Poppins)
- **Hierarchy**: Large headings with medium weight, body text with regular weight
- **Readability**: Ensure sufficient contrast against translucent backgrounds

## Layout System

### Spacing
Use Tailwind units: **4, 6, 8, 12** (e.g., p-4, gap-6, mb-8, py-12)

### Primary Sections
1. **Header/Navigation**: Glassmorphic bar with logo (provided image), workspace name, action buttons
2. **Recently Accessed Workspaces**: Horizontal scrollable cards showing recent workspaces with customizable retention time display
3. **Main Workspace View**: File/folder browser with glassmorphic cards for each item
4. **File Manager Grid**: 3-4 column responsive grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4)
5. **Modals/Overlays**: Centered glassmorphic panels for workspace access, file upload, text record creation

## Component Library

### Glass Cards
- Backdrop blur with rgba background
- 1px light border
- Rounded corners (rounded-lg to rounded-xl)
- Subtle shadow for depth

### Buttons
- **Primary**: Glassmorphic with vibrant accent overlay, when placed on images use backdrop-blur backgrounds
- **Secondary**: Outline style with glass effect
- **Icon Buttons**: Minimal glass with hover glow

### Input Fields
- Translucent backgrounds with subtle borders
- Focused state: increased border brightness/glow
- Placeholder text: semi-transparent white

### File/Folder/Text Record Items
- Glass card design with preview/icon
- File type indicators with colored accents
- Action buttons (delete, copy) appear on hover
- Text records show AI-generated names prominently

### Workspace Access Interface
- Centered modal with strong glassmorphic effect
- Name and password inputs
- Large "Access Workspace" button

## Interactions
- **Hover States**: Subtle glow/brightness increase on glass elements
- **Animations**: Minimal, smooth transitions (200-300ms)
- **Focus States**: Bright outline glow on interactive elements
- **Drag & Drop**: Visual feedback with glass elevation changes

## Logo Integration
Use the provided Unbenannt_1763051630043.png image as the logo prominently in:
- Header/navigation (top-left)
- Workspace selection screen
- Empty states

## Accessibility
- Maintain high contrast ratios despite transparency
- Ensure all interactive elements have clear visual affordances
- Support keyboard navigation with visible focus states

## Key Screens Layout

### Landing/Workspace Access
- Centered glassmorphic modal on gradient background
- Logo at top
- Workspace name/password inputs
- Recently accessed workspaces below

### Main Workspace
- Top navigation with logo, workspace name, logout
- Breadcrumb navigation for folders
- Grid of glassmorphic file/folder/text cards
- Floating action buttons for adding files/folders/text records

### Text Record View
- Full glassmorphic panel showing text content
- Copy button prominently placed
- Edit and delete actions visible
- AI-generated name displayed as title

**No Hero Image**: This is a utility application, not a marketing site