import { useState, useRef, useEffect, KeyboardEvent, ChangeEvent } from "react";
import axios from "axios";

interface Message {
    role: "user" | "assistant";
    content: string;
}

interface Car {
    _id: string;
    brand: string;
    model: string;
    price: number;
    year: number;
    fuelType: string;
    city: string;
    transmission: string;
}

interface ChatResponse {
    reply: string;
    cars: Car[];
}

export default function ChatBot() {
    const [open, setOpen] = useState<boolean>(false);
    const [messages, setMessages] = useState<Message[]>([
        {
            role: "assistant",
            content:
                "Namaste! 🚗 Main Carstock AI Assistant hoon.\n\nAap kaunsi car dhundh rahe hain? Budget, brand, city batayein!\n\n(Hello! Tell me your budget, brand, city — I'll find the perfect car!)",
        },
    ]);
    const [cars, setCars] = useState<Car[]>([]);
    const [input, setInput] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, cars, loading]);

    const send = async (): Promise<void> => {
        if (!input.trim() || loading) return;

        const userMsg: Message = { role: "user", content: input };
        const newMessages: Message[] = [...messages, userMsg];
        setMessages(newMessages);
        setInput("");
        setLoading(true);
        setCars([]);

        try {
            const { data } = await axios.post<ChatResponse>("/api/chat", {
                message: input,
                history: messages,
            });

            setMessages([
                ...newMessages,
                { role: "assistant", content: data.reply },
            ]);

            if (data.cars?.length) {
                setCars(data.cars);
            }
        } catch {
            setMessages([
                ...newMessages,
                {
                    role: "assistant",
                    content: "Sorry, kuch error aa gaya. Please dobara try karein. 🙏",
                },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
        if (e.key === "Enter") send();
    };

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
        setInput(e.target.value);
    };

    return (
        <div
            style={{
                position: "fixed",
                bottom: 24,
                right: 24,
                zIndex: 9999,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
            }}
        >
            {/* Chat Window */}
            {open && (
                <div
                    style={{
                        width: 360,
                        height: 540,
                        background: "#fff",
                        borderRadius: 16,
                        boxShadow: "0 12px 40px rgba(0,0,0,0.18)",
                        display: "flex",
                        flexDirection: "column",
                        marginBottom: 12,
                        border: "1px solid #e5e7eb",
                    }}
                >
                    {/* Header */}
                    <div
                        style={{
                            background: "linear-gradient(135deg, #c8963c, #e6b05a)",
                            padding: "14px 16px",
                            borderRadius: "16px 16px 0 0",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                        }}
                    >
                        <div>
                            <div style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>
                                🚗 CarStock AI
                            </div>
                            <div style={{ color: "rgba(255,255,255,0.85)", fontSize: 12 }}>
                                Hindi & English · Powered by Gemini
                            </div>
                        </div>
                        <button
                            onClick={() => setOpen(false)}
                            style={{
                                background: "none",
                                border: "none",
                                color: "#fff",
                                fontSize: 22,
                                cursor: "pointer",
                                lineHeight: 1,
                            }}
                        >
                            ×
                        </button>
                    </div>

                    {/* Messages */}
                    <div
                        style={{
                            flex: 1,
                            overflowY: "auto",
                            padding: "12px 12px 0",
                            display: "flex",
                            flexDirection: "column",
                            gap: 8,
                        }}
                    >
                        {messages.map((m, i) => (
                            <div
                                key={i}
                                style={{
                                    alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                                    background: m.role === "user" ? "#c8963c" : "#f3f4f6",
                                    color: m.role === "user" ? "#fff" : "#111",
                                    borderRadius:
                                        m.role === "user"
                                            ? "12px 12px 2px 12px"
                                            : "12px 12px 12px 2px",
                                    padding: "10px 14px",
                                    maxWidth: "82%",
                                    fontSize: 13.5,
                                    lineHeight: 1.5,
                                    whiteSpace: "pre-line",
                                }}
                            >
                                {m.content}
                            </div>
                        ))}

                        {/* Car Results */}
                        {cars.length > 0 && (
                            <div
                                style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 4 }}
                            >
                                {cars.map((car) => (
                                    <div
                                        key={car._id}
                                        style={{
                                            border: "1px solid #e5e7eb",
                                            borderRadius: 10,
                                            padding: "10px 12px",
                                            fontSize: 13,
                                            background: "#fffbf5",
                                        }}
                                    >
                                        <div style={{ fontWeight: 600, color: "#1a1a1a" }}>
                                            {car.brand} {car.model} ({car.year})
                                        </div>
                                        <div
                                            style={{ color: "#c8963c", fontWeight: 700, fontSize: 14 }}
                                        >
                                            ₹{car.price?.toLocaleString("en-IN")}
                                        </div>
                                        <div style={{ color: "#6b7280", marginTop: 2 }}>
                                            {car.city} · {car.fuelType} · {car.transmission}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Loading */}
                        {loading && (
                            <div
                                style={{
                                    alignSelf: "flex-start",
                                    background: "#f3f4f6",
                                    borderRadius: 12,
                                    padding: "10px 14px",
                                    fontSize: 13,
                                    color: "#555",
                                }}
                            >
                                ⏳ Searching cars...
                            </div>
                        )}

                        <div ref={bottomRef} />
                    </div>

                    {/* Input */}
                    <div
                        style={{
                            display: "flex",
                            padding: 10,
                            gap: 8,
                            borderTop: "1px solid #e5e7eb",
                        }}
                    >
                        <input
                            value={input}
                            onChange={handleInputChange}
                            onKeyDown={handleKeyDown}
                            placeholder="e.g. 5 lakh mein diesel car..."
                            disabled={loading}
                            style={{
                                flex: 1,
                                border: "1px solid #e5e7eb",
                                borderRadius: 8,
                                padding: "9px 12px",
                                fontSize: 13.5,
                                outline: "none",
                                opacity: loading ? 0.6 : 1,
                            }}
                        />
                        <button
                            onClick={send}
                            disabled={loading}
                            style={{
                                background: loading ? "#ccc" : "#c8963c",
                                color: "#fff",
                                border: "none",
                                borderRadius: 8,
                                padding: "9px 16px",
                                cursor: loading ? "not-allowed" : "pointer",
                                fontWeight: 600,
                                fontSize: 13,
                            }}
                        >
                            Send
                        </button>
                    </div>
                </div>
            )}

            {/* Floating Button */}
            <button
                onClick={() => setOpen(!open)}
                style={{
                    width: 58,
                    height: 58,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #c8963c, #e6b05a)",
                    color: "#fff",
                    border: "none",
                    fontSize: 26,
                    cursor: "pointer",
                    boxShadow: "0 4px 16px rgba(200,150,60,0.5)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                🚗
            </button>
        </div>
    );
}
