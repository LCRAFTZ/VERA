export default function FramePreview() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-[#0A0B0D] p-8">
            <div className="relative w-full max-w-2xl">
                {/* Subtle glow effect */}
                <div className="absolute inset-0 bg-[#0052FF] blur-[100px] opacity-10 rounded-3xl"></div>

                {/* Main card */}
                <div className="relative bg-gradient-to-br from-[#111318] to-[#1a1d24] rounded-2xl shadow-2xl border border-white/5 overflow-hidden">
                    {/* Header section with logo */}
                    <div className="bg-gradient-to-b from-white/5 to-transparent border-b border-white/5 px-12 py-8">
                        <div className="flex items-center gap-3">
                            <img src="/vera-logo.png" alt="VERA" className="w-14 h-auto" />
                            <div className="text-4xl font-bold text-white tracking-tight">VERA</div>
                        </div>
                    </div>

                    {/* Score section */}
                    <div className="px-12 py-10">
                        <div className="flex flex-col items-center mb-10">
                            <div className="text-8xl font-bold bg-gradient-to-br from-[#0052FF] to-[#00D4FF] bg-clip-text text-transparent mb-3">
                                84
                            </div>
                            <div className="text-xl text-gray-400 font-medium">Reputation Score</div>
                        </div>

                        {/* Metrics grid */}
                        <div className="grid gap-4 mb-8">
                            {/* Signal */}
                            <div className="bg-white/[0.02] backdrop-blur-sm rounded-xl p-5 border border-white/5 hover:border-white/10 transition-all">
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xl">⭐</span>
                                        <span className="text-white font-semibold text-lg">Signal</span>
                                    </div>
                                    <div className="text-[#0052FF] font-bold text-xl">88</div>
                                </div>
                                <div className="text-sm text-gray-500">High-quality replies from experts</div>
                            </div>

                            {/* Gravity */}
                            <div className="bg-white/[0.02] backdrop-blur-sm rounded-xl p-5 border border-white/5 hover:border-white/10 transition-all">
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xl">🪐</span>
                                        <span className="text-white font-semibold text-lg">Gravity</span>
                                    </div>
                                    <div className="text-[#00D4FF] font-bold text-xl flex items-center gap-1">
                                        0.92
                                        <span className="text-green-400">↑</span>
                                    </div>
                                </div>
                                <div className="text-sm text-gray-500">Deepened 3 threads with 7 unique users</div>
                            </div>

                            {/* Radius */}
                            <div className="bg-white/[0.02] backdrop-blur-sm rounded-xl p-5 border border-white/5 hover:border-white/10 transition-all">
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xl">🌍</span>
                                        <span className="text-white font-semibold text-lg">Radius</span>
                                    </div>
                                    <div className="text-purple-400 font-bold text-xl">4/5</div>
                                </div>
                                <div className="text-sm text-gray-500">Domains: dev, security, governance, crypto</div>
                            </div>
                        </div>

                        {/* Footer tagline */}
                        <div className="text-center pt-6 pb-4 border-t border-white/5">
                            <div className="text-base text-gray-400 font-medium mb-3">
                                Recursive. Verifiable. On Base.
                            </div>
                            <a
                                href="https://github.com/LCRAFTZ/VERA"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-[#0052FF] transition-colors"
                            >
                                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                                </svg>
                                github.com/LCRAFTZ/VERA
                            </a>
                        </div>

                        {/* Action buttons */}
                        <div className="flex gap-3 mt-6">
                            <button className="flex-1 px-6 py-3.5 bg-[#0052FF] hover:bg-[#0046D6] text-white rounded-xl font-semibold transition-all shadow-lg shadow-[#0052FF]/20">
                                Explain This
                            </button>
                            <button className="flex-1 px-6 py-3.5 bg-white/5 hover:bg-white/10 text-white rounded-xl font-semibold transition-all border border-white/10">
                                Check Eligibility
                            </button>
                        </div>
                    </div>
                </div>

                {/* Info footer */}
                <div className="mt-6 text-center">
                    <p className="text-xs text-gray-600">
                        Preview of VERA Frame • API: <code className="bg-white/5 px-2 py-1 rounded text-gray-500">/api/frame</code>
                    </p>
                </div>
            </div>
        </div>
    );
}
