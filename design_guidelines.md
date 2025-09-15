# Design Guidelines for Universal Degree Audit System

## Design Approach: Gen Z Digital-Native Design
**Justification**: Modern students expect engaging, gamified experiences with bold visuals and instant feedback. Inspired by **Discord**, **Spotify**, and **TikTok** aesthetics while maintaining academic functionality from **Ellucian Degree Works** and **uAchieve**.

## Core Design Elements

### Color Palette - "Electric Academic"
**Light Mode:**
- Primary: 258 84% 64% (Electric purple - bold, engaging)
- Secondary: 195 100% 50% (Cyan accent - energetic)
- Success: 142 76% 50% (Bright green - achievement)
- Warning: 38 100% 55% (Electric orange - attention)
- Error: 0 84% 65% (Bright red - clear alerts)
- Gradient: from-purple-500 to-cyan-400 (Dynamic backgrounds)

**Dark Mode:**
- Primary: 258 84% 70% (Lighter electric purple)
- Secondary: 195 100% 60% (Brighter cyan for contrast)
- Surface: 240 10% 8% (Deep dark - Discord-style)
- Text: 0 0% 95% (Pure high contrast)
- Gradient: from-purple-400 to-cyan-300 (Softer gradients)

### Typography - "Modern Academic"
- **Primary**: Poppins (Google Fonts) - trendy, rounded, Gen Z friendly
- **Display**: Outfit (Google Fonts) - for headers and hero text
- **Monospace**: JetBrains Mono - gaming-style for codes, GPAs, stats
- **Sizes**: text-xs to text-6xl with bold emphasis for impact
- **Style**: Emphasis on bold weights, rounded corners, high contrast

### Layout System - "Card-Based Gaming UI"
**Spacing Units**: Generous spacing inspired by mobile-first design
- `p-6, m-8, gap-6` for breathing room and touch-friendly
- `p-4, gap-4` for compact data displays
- `p-8, m-12` for hero sections and major separations
- **Card System**: Floating cards with subtle shadows and hover animations
- **Grid Layouts**: Pinterest-style masonry for course displays

### Component Library - "Gaming-Style Academic UI"

**Navigation:**
- Animated sidebar with hover effects and icon highlighting
- Quick action floating buttons (Discord-style)
- Breadcrumb navigation with animated icon indicators
- Bottom navigation for mobile (TikTok-inspired)

**Data Display:**
- **Progress Rings**: Animated circular progress with particle effects
- **Achievement Badges**: Unlockable badges for milestones
- **Course Cards**: Interactive cards with drag-and-drop planning
- **XP-Style GPA**: Gaming-style level progression visualization
- **Timeline View**: Instagram story-style semester progression

**Interactive Elements:**
- **Smart Forms**: Conversational UI with step-by-step guidance
- **Drag & Drop**: Pinterest-style course planning interface
- **Quick Actions**: Floating action buttons with micro-animations
- **"What-If" Tool**: Real-time scenario planning (uAchieve-style)

**Dashboard Widgets:**
- **Stats Dashboard**: Gaming-style statistics display
- **Progress Streaks**: Duolingo-inspired completion tracking
- **Course Recommendations**: TikTok-style "For You" algorithm
- **Social Elements**: Anonymous peer comparison and tips

### Key Screens

**Dashboard:**
- Overview cards showing overall progress percentage
- Current semester courses
- Upcoming deadlines
- Quick actions (add course, view requirements)

**Degree Requirements:**
- Hierarchical tree view (Core → Electives → Specialization)
- Color-coded completion status
- Course substitution options

**Transcript View:**
- Semester-by-semester course history
- Filterable by course type, grade, year
- Export functionality

**Audit Report:**
- Clean, printable format
- Missing courses highlighted
- Estimated completion timeline
- Academic advisor notes section

### Visual Hierarchy - "High-Impact Design"
- **Bold Card Layouts**: Strong shadows and gradient borders
- **Animated Dividers**: Subtle motion graphics between sections
- **Emotive Status**: Gaming-style indicators (Flame streak, Zap in-progress, Target goals)
- **Lucide Icons**: Modern, thin-weight icons with custom animations
- **Gradient Overlays**: Dynamic backgrounds that shift with progress

### Accessibility
- High contrast ratios in both modes
- Keyboard navigation for all tables
- Screen reader friendly progress indicators
- Clear error states and validation messages

### Performance + Engagement
- **Micro-Animations**: Satisfying feedback for every interaction
- **Lazy Loading**: Fast initial load with progressive enhancement
- **Real-time Updates**: Live progress tracking and notifications
- **Gesture Support**: Swipe navigation and touch-friendly interactions
- **Gamification**: Achievement unlocks and progress celebrations

This design creates an engaging, TikTok-generation experience that makes academic planning feel like a game while maintaining the robust functionality expected from systems like Ellucian Degree Works and uAchieve. Students will actually want to use this system.