import { useState } from "mokira";

function App() {
    const [count, setCount] = useState(0);

    return (
        <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">

            <div className="w-full max-w-lg flex flex-col gap-8">

                {/* Brand */}
                <header className="flex items-center justify-center gap-3">

                    <div className="bg-indigo-600 rounded-xl p-3 text-xl font-bold shadow-lg">
                        M
                    </div>

                    <span className="text-xl font-bold tracking-wide">
                        MOKIRA
                    </span>

                </header>

                {/* Hero */}
                <section className="text-center flex flex-col gap-4">

                    <div>
                        <span className="bg-indigo-900 text-indigo-200 rounded-full px-4 py-2 text-xs">
                            YOUR MOKIRA APP IS RUNNING
                        </span>
                    </div>

                    <h1 className="text-4xl font-bold">
                        Welcome to Mokira.
                    </h1>

                    <p className="text-slate-400 text-base leading-normal">
                        Build interactive web applications
                        with JSX, reactive state and
                        built-in LiteStyle.
                    </p>

                </section>

                {/* Interactive example */}
                <section className="bg-slate-900 border border-slate-800 rounded-xl p-8 flex flex-col items-center gap-6 shadow-lg">

                    <h2 className="text-2xl font-bold">
                        Try your first component
                    </h2>

                    <p className="text-slate-400 text-sm text-center">
                        This counter demonstrates Mokira's
                        reactive state system.
                    </p>

                    <div className="text-4xl font-bold text-indigo-400">
                        {count}
                    </div>

                    <div className="flex items-center gap-3">

                        <button
                            className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-3 rounded-lg transition"
                            onClick={() => setCount(count - 1)}
                            aria-label="Decrease count"
                        >
                            −
                        </button>

                        <button
                            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-lg font-semibold transition"
                            onClick={() => setCount(count + 1)}
                        >
                            Increase count
                        </button>

                        <button
                            className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-3 rounded-lg transition"
                            onClick={() => setCount(0)}
                        >
                            Reset
                        </button>

                    </div>

                    <code className="bg-slate-950 text-slate-400 text-xs rounded-lg px-4 py-3">
                        Edit src/App.jsx to get started.
                    </code>

                </section>

                {/* Features */}
                <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                    <article className="bg-slate-900 border border-slate-800 rounded-lg p-4 flex flex-col gap-2">

                        <span className="text-indigo-400 text-xl">
                            {"</>"}
                        </span>

                        <h3 className="font-bold">
                            JSX
                        </h3>

                        <p className="text-slate-400 text-sm">
                            Build reusable UI components.
                        </p>

                    </article>

                    <article className="bg-slate-900 border border-slate-800 rounded-lg p-4 flex flex-col gap-2">

                        <span className="text-cyan-400 text-xl">
                            ⚡
                        </span>

                        <h3 className="font-bold">
                            Reactive
                        </h3>

                        <p className="text-slate-400 text-sm">
                            Make interfaces interactive.
                        </p>

                    </article>

                    <article className="bg-slate-900 border border-slate-800 rounded-lg p-4 flex flex-col gap-2">

                        <span className="text-purple-400 text-xl">
                            ◇
                        </span>

                        <h3 className="font-bold">
                            LiteStyle
                        </h3>

                        <p className="text-slate-400 text-sm">
                            Style directly inside JSX.
                        </p>

                    </article>

                </section>

                {/* Footer */}
                <footer className="text-center text-slate-400 text-sm flex flex-col gap-2">

                    <p>
                        Powered by Mokira.
                    </p>

                    <p className="text-xs">
                        Start small. Build something great.
                    </p>

                </footer>

            </div>

        </main>
    );
}

export default App;