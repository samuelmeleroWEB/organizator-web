# Organizator.AI ⚡️

👉 **[¡Prueba la Demo Gratis en Vivo Aquí!](https://organizator-web.vercel.app/)**



**Organizator.AI** generates a daily agenda using GroqCloud, based on your available work hours, fixed meetings, and pending tasks.

## 🌟 Features

*   **Intelligent Scheduling**: Automatically organizes your tasks applying productivity best practices (e.g., placing high-concentration tasks early in the morning).
*   **Dynamic Time Blocking**: Respects your existing commitments and fixed time blocks (meetings, appointments).
*   **Adaptive Breaks**: Suggests active pauses to maintain your energy throughout the day.
*   **AI Integration**: GroqCloud generates agendas from the server.
*   **Beautiful UI**: A modern, glassmorphic layout with fluid animations powered by Tailwind CSS and Framer Motion.
*   **Real-time Simulation**: Test the application instantly with the "Demo Gratis" feature.

## 🚀 Tech Stack

*   **Framework**: [Next.js](https://nextjs.org/) (App Router)
*   **Library**: [React](https://react.dev/) 19
*   **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
*   **Animations**: [Framer Motion](https://www.framer.com/motion/)
*   **Icons**: [Lucide React](https://lucide.dev/)
*   **Language**: [TypeScript](https://www.typescriptlang.org/)

## 🛠️ Getting Started

Follow these instructions to get a copy of the project up and running on your local machine.

### Prerequisites

*   Node.js (v20+ recommended)
*   npm (or yarn / pnpm)

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/samuelmeleroWEB/organizator-web.git
    cd organizator-web
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Run the development server**
    ```bash
    npm run dev
    ```

4.  **Open in your browser**
    Navigate to [http://localhost:3000](http://localhost:3000) to view the application.

## 🤖 Using the AI

Set `GROQ_API_KEY` in `.env.local` for local development or in your deployment's server environment. The default model is `openai/gpt-oss-20b`. To override it, set `GROQ_MODEL` to a Groq model that supports strict structured outputs.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/samuelmeleroWEB/organizator-web/issues).

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.

---
Built by Samuel Melero 🚀
