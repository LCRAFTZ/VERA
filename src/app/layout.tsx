import './globals.css'

export const metadata = {
    title: 'VERA Protocol - Reputation Score',
    description: 'Verifiable Engagement & Reputation Analytics on Base',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    )
}
