"use client"

type Props = {
    title: string;
    children: React.ReactNode;
    error?: string | null;
};

export default function AuthForm({ title, children, error }: Props) {
    return(
        <div className="p-6 rounded-lg shadow m-auto w-[400px]">
            <h2 className="text-xl font-semibold mb-4 text-center">{title}</h2>
            <hr />
            {error && <div className="text-sm text-red-600 mb-2">{error}</div>}
            {children}
        </div>
    )
}