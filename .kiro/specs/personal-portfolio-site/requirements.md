# Requirements Document

## Introduction

This feature is a single-page personal portfolio website for the site owner. Its structure is modeled on the reference site https://laboiteaslides.fr/ (an agency landing page): a navigation bar, a bold hero with a headline and call to action, a row of key figures, a grid of selected work, a references/testimonials band, a "how I work" section split into pillars, a services section, a closing contact call to action, and a footer. The portfolio uses the Owner's own content and branding, not the reference site's text, logos, or images. The visual identity uses a red, white, and gold color palette. The site is built with plain HTML and CSS, minimal JavaScript, no framework, and no build step.

## Glossary

- **Portfolio_Site**: The personal portfolio website delivered by this feature, consisting of one HTML page, one stylesheet, and at most one small script file.
- **Owner**: The person whose work the Portfolio_Site presents.
- **Visitor**: Any person viewing the Portfolio_Site in a web browser.
- **Navigation_Bar**: The header bar containing the Owner's name or logo and links to page sections.
- **Hero_Section**: The first full-width section, containing the main headline, a short tagline, and a primary call-to-action link.
- **Stats_Section**: The section displaying key figures (for example years of experience, projects delivered).
- **Projects_Section**: The section showcasing the Owner's selected work as Project_Cards.
- **Project_Card**: A visual tile showing one project's image, title, short description, and a link to the project.
- **References_Section**: The section displaying testimonials and, optionally, names or logos of clients/collaborators.
- **Approach_Section**: The section describing the Owner's way of working as three pillars.
- **Services_Section**: The section listing the skills or services the Owner offers.
- **Contact_Section**: The closing section with a call-to-action headline, a Mailto_Link, and social profile links.
- **Mailto_Link**: A link using the `mailto:` scheme with the Owner's email address, opening the Visitor's email client.
- **Footer**: The bottom bar containing copyright and social links.
- **Color_Palette**: The set of brand colors: Primary_Red, White, and Accent_Gold.
- **Primary_Red**: The dominant brand color, a deep red (default #B3121F).
- **Accent_Gold**: The accent color, a metallic gold (default #C9A227).
- **White**: The base background color (#FFFFFF).
- **Reduced_Motion_Preference**: The Visitor's operating system setting exposed to the page as the `prefers-reduced-motion: reduce` media query.
- **Mobile_Viewport**: A viewport narrower than 768 CSS pixels.
- **Desktop_Viewport**: A viewport 1024 CSS pixels wide or wider.

## Requirements

### Requirement 1: Color Palette and Visual Identity

**User Story:** As the Owner, I want the site to use a red, white, and gold palette, so that the portfolio has a distinctive personal brand.

#### Acceptance Criteria

1. THE Portfolio_Site SHALL define Primary_Red, White, and Accent_Gold as named, reusable color tokens in a single location in the stylesheet.
2. THE Portfolio_Site SHALL use White as the default page background color.
3. THE Portfolio_Site SHALL use Primary_Red as the background color of the Hero_Section, the Stats_Section, and the Contact_Section.
4. THE Portfolio_Site SHALL use Accent_Gold for headline highlights, section divider lines, icons, and the hover state of primary buttons.
5. THE Portfolio_Site SHALL render all body text with a contrast ratio of at least 4.5:1 against the text's background color.
6. THE Portfolio_Site SHALL render large text (24 CSS pixels or larger) with a contrast ratio of at least 3:1 against the text's background color.

### Requirement 2: Navigation

**User Story:** As a Visitor, I want a persistent navigation bar, so that I can jump to any section of the portfolio.

#### Acceptance Criteria

1. THE Navigation_Bar SHALL display the Owner's name or logo and one link for each of the Projects_Section, Approach_Section, Services_Section, and Contact_Section.
2. WHILE the Visitor scrolls the page, THE Navigation_Bar SHALL remain fixed at the top of the viewport.
3. WHEN the Visitor activates a Navigation_Bar link, THE Portfolio_Site SHALL scroll to the target section.
4. WHILE the viewport is a Mobile_Viewport, THE Navigation_Bar SHALL replace the section links with a menu toggle button.
5. WHEN the Visitor activates the menu toggle button, THE Navigation_Bar SHALL open or close a menu containing the section links and SHALL update the toggle button's expanded state for assistive technologies.

### Requirement 3: Hero Section

**User Story:** As a Visitor, I want a bold introduction, so that I immediately understand who the Owner is and what the Owner does.

#### Acceptance Criteria

1. THE Hero_Section SHALL display the Owner's name, a headline, a tagline of at most 200 characters, and a primary call-to-action link.
2. THE Hero_Section SHALL occupy at least 90% of the initial viewport height on a Desktop_Viewport.
3. THE Hero_Section SHALL display at least one word of the headline in Accent_Gold.
4. WHEN the Visitor activates the primary call-to-action link, THE Portfolio_Site SHALL scroll to the Contact_Section.
5. THE Hero_Section SHALL display a secondary link that scrolls to the Projects_Section when activated.

### Requirement 4: Key Figures

**User Story:** As a Visitor, I want to see key numbers about the Owner, so that I can gauge the Owner's experience at a glance.

#### Acceptance Criteria

1. THE Stats_Section SHALL display between 3 and 4 key figures, each as a static numeric value with a label.

### Requirement 5: Projects Showcase

**User Story:** As a Visitor, I want to browse the Owner's selected work, so that I can evaluate the Owner's skills.

#### Acceptance Criteria

1. THE Projects_Section SHALL display one Project_Card per showcased project.
2. THE Project_Card SHALL display the project image, title, short description, and a link to the project.
3. WHILE the viewport is a Desktop_Viewport, THE Projects_Section SHALL arrange Project_Cards in a grid of 3 columns.
4. WHILE the viewport is a Mobile_Viewport, THE Projects_Section SHALL arrange Project_Cards in a single column.
5. WHEN the Visitor hovers over or keyboard-focuses a Project_Card link, THE Project_Card SHALL show an Accent_Gold border.

### Requirement 6: References and Testimonials

**User Story:** As a Visitor, I want to see who the Owner has worked with, so that I can trust the Owner's work.

#### Acceptance Criteria

1. THE References_Section SHALL display each testimonial as a static list item with the quote, author name, and author role.
2. WHERE the Owner provides client or collaborator logos, THE References_Section SHALL display the logos in a horizontal row that wraps on narrow viewports.

### Requirement 7: Approach Pillars

**User Story:** As a Visitor, I want to understand how the Owner works, so that I know what collaborating with the Owner looks like.

#### Acceptance Criteria

1. THE Approach_Section SHALL display exactly three pillars, each with an icon, a title, and a description.
2. THE Approach_Section SHALL render each pillar icon in Accent_Gold.
3. WHILE the viewport is a Desktop_Viewport, THE Approach_Section SHALL arrange the three pillars side by side.

### Requirement 8: Services and Skills

**User Story:** As a Visitor, I want a list of what the Owner offers, so that I can tell whether the Owner fits my needs.

#### Acceptance Criteria

1. THE Services_Section SHALL display each service with a title and a description of at most 300 characters.
2. THE Services_Section SHALL display the Owner's skills as labeled tags.

### Requirement 9: Contact

**User Story:** As a Visitor, I want to contact the Owner directly from the site, so that I can start a conversation about work.

#### Acceptance Criteria

1. THE Contact_Section SHALL display a call-to-action headline, a Mailto_Link, the Owner's email address as visible text, and social profile links.
2. WHEN the Visitor activates the Mailto_Link, THE Portfolio_Site SHALL open the Visitor's email client with the Owner's email address as the recipient.
3. THE Contact_Section SHALL display the Owner's email address as selectable text so that a Visitor without a configured email client can copy the address.

### Requirement 10: Footer

**User Story:** As a Visitor, I want a footer with key links, so that I can find social profiles at the bottom of the page.

#### Acceptance Criteria

1. THE Footer SHALL display the Owner's name, a copyright notice with the year, and the social profile links.
2. THE Footer SHALL display a "back to top" link that scrolls to the Hero_Section when activated.

### Requirement 11: Scroll Fade-In

**User Story:** As a Visitor, I want sections to fade into view, so that the site feels lively like the reference site.

#### Acceptance Criteria

1. WHEN a section first enters the viewport, THE Portfolio_Site SHALL fade in the section content over 400 to 800 milliseconds using a CSS transition.
2. WHILE the Reduced_Motion_Preference is enabled, THE Portfolio_Site SHALL display all section content immediately without fade-in or smooth scrolling.
3. IF JavaScript is disabled or fails to load, THEN THE Portfolio_Site SHALL display all section content without fade-in.

### Requirement 12: Responsiveness, Accessibility, and Performance

**User Story:** As a Visitor on any device, I want the site to load fast and be usable, so that I can view the portfolio comfortably.

#### Acceptance Criteria

1. THE Portfolio_Site SHALL render without horizontal scrolling on viewports from 320 to 2560 CSS pixels wide.
2. THE Portfolio_Site SHALL make every interactive element reachable and operable with the keyboard alone.
3. THE Portfolio_Site SHALL display a visible Accent_Gold focus outline on the element that has keyboard focus, with a contrast ratio of at least 3:1 against the adjacent background.
4. THE Portfolio_Site SHALL provide alternative text for every project image and logo.
5. THE Portfolio_Site SHALL use semantic landmark elements (header, nav, main, footer) and one heading per section in a logical heading order.
6. THE Portfolio_Site SHALL set a page title and meta description.
7. THE Portfolio_Site SHALL load with no JavaScript framework, no CSS framework, and no build step, using only the Owner's HTML, CSS, at most one script file, and images.
8. THE Portfolio_Site SHALL serve project images sized no larger than twice the displayed width and SHALL lazy-load images below the Hero_Section.

## Out of Scope

- Project tag filtering and project detail modal (projects are a static grid of cards with links).
- Testimonial carousel and auto-advance (testimonials are a static list).
- Count-up animation for key figures (figures are static).
- Active-section highlighting and scroll-triggered style changes in the Navigation_Bar.
- A separate structured content data file, build-time content validation, and serialization round-trip checks (content is edited directly in the HTML).
- Server-side email sending and an on-page contact form (contact uses a Mailto_Link, so there is no form input to validate).
- A specific Largest Contentful Paint target.
