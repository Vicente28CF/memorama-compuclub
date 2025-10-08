"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Monitor,
  HardDrive,
  Cpu,
  Wifi,
  Folder,
  Settings,
  Terminal,
  Search,
  RotateCcw,
  Trophy,
  Clock,
  Star,
} from "lucide-react"

type CardType = {
  id: number
  pairId: number
  type: "text" | "image"
  concept: string
  definition: string
  imageUrl?: string
  icon: React.ReactNode
  matched: boolean
  flipped: boolean
}

const concepts = [
  {
    concept: "Escritorio",
    definition: "Pantalla principal de Windows donde se muestran iconos y ventanas",
    imageUrl: "/windows-11-desktop-screen-with-icons-and-taskbar.jpg",
    icon: <Monitor className="w-8 h-8" />,
  },
  {
    concept: "Barra de Tareas",
    definition: "Barra inferior que muestra programas abiertos y accesos rápidos",
    imageUrl: "/windows-11-taskbar-centered-icons-start-menu.jpg",
    icon: <HardDrive className="w-8 h-8" />,
  },
  {
    concept: "CPU",
    definition: "Procesador central que ejecuta las instrucciones del sistema",
    imageUrl: "/computer-processor-cpu-chip-closeup.jpg",
    icon: <Cpu className="w-8 h-8" />,
  },
  {
    concept: "Explorador de Archivos",
    definition: "Aplicación para navegar y organizar carpetas y archivos",
    imageUrl: "/windows-11-file-explorer-window-with-folders.jpg",
    icon: <Folder className="w-8 h-8" />,
  },
  {
    concept: "Configuración",
    definition: "Panel para ajustar opciones del sistema operativo",
    imageUrl: "/windows-11-settings-app-interface.jpg",
    icon: <Settings className="w-8 h-8" />,
  },
  {
    concept: "CMD",
    definition: "Símbolo del sistema para ejecutar comandos de texto",
    imageUrl: "/windows-command-prompt-terminal-black-screen.jpg",
    icon: <Terminal className="w-8 h-8" />,
  },
  {
    concept: "Búsqueda",
    definition: "Herramienta para encontrar archivos y aplicaciones rápidamente",
    imageUrl: "/windows-11-search-box-interface.jpg",
    icon: <Search className="w-8 h-8" />,
  },
  {
    concept: "Wi-Fi",
    definition: "Conexión inalámbrica a internet y redes",
    imageUrl: "/wifi-wireless-network-icon-signal-waves.jpg",
    icon: <Wifi className="w-8 h-8" />,
  },
]

export default function MemoramaGame() {
  const [cards, setCards] = useState<CardType[]>([])
  const [flippedCards, setFlippedCards] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [matches, setMatches] = useState(0)
  const [time, setTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [gameWon, setGameWon] = useState(false)

  const audioContextRef = useRef<AudioContext | null>(null)
  const confettiCanvasRef = useRef<HTMLCanvasElement>(null)

  const getAudioContext = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
    return audioContextRef.current
  }

  const playFlipSound = () => {
    const audioContext = getAudioContext()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.frequency.value = 800
    oscillator.type = "sine"

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1)

    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.1)
  }

  const playSuccessSound = () => {
    const audioContext = getAudioContext()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.type = "sine"

    oscillator.frequency.setValueAtTime(523, audioContext.currentTime) // C5
    oscillator.frequency.setValueAtTime(659, audioContext.currentTime + 0.1) // E5
    oscillator.frequency.setValueAtTime(784, audioContext.currentTime + 0.2) // G5

    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4)

    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.4)
  }

  const playErrorSound = () => {
    const audioContext = getAudioContext()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.type = "sawtooth"

    oscillator.frequency.setValueAtTime(400, audioContext.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.3)

    gainNode.gain.setValueAtTime(0.15, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3)

    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.3)
  }

  const launchConfetti = () => {
    const canvas = confettiCanvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const confettiPieces: Array<{
      x: number
      y: number
      vx: number
      vy: number
      rotation: number
      rotationSpeed: number
      color: string
      size: number
    }> = []

    const colors = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A", "#98D8C8", "#F7DC6F", "#BB8FCE", "#85C1E2"]

    for (let i = 0; i < 150; i++) {
      confettiPieces.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: (Math.random() - 0.5) * 15,
        vy: (Math.random() - 0.5) * 15 - 5,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4,
      })
    }

    let animationFrame: number

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      confettiPieces.forEach((piece, index) => {
        piece.x += piece.vx
        piece.y += piece.vy
        piece.vy += 0.3
        piece.rotation += piece.rotationSpeed

        ctx.save()
        ctx.translate(piece.x, piece.y)
        ctx.rotate((piece.rotation * Math.PI) / 180)
        ctx.fillStyle = piece.color
        ctx.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 1.5)
        ctx.restore()

        if (piece.y > canvas.height) {
          confettiPieces.splice(index, 1)
        }
      })

      if (confettiPieces.length > 0) {
        animationFrame = requestAnimationFrame(animate)
      }
    }

    animate()

    setTimeout(() => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame)
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }, 5000)
  }

  useEffect(() => {
    initializeGame()
  }, [])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isPlaying && !gameWon) {
      interval = setInterval(() => {
        setTime((prev) => prev + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isPlaying, gameWon])

  useEffect(() => {
    if (gameWon) {
      launchConfetti()
    }
  }, [gameWon])

  const initializeGame = () => {
    const gameCards: CardType[] = []
    concepts.forEach((concept, index) => {
      // Carta con texto (definición)
      gameCards.push({
        id: index * 2,
        pairId: index,
        type: "text",
        concept: concept.concept,
        definition: concept.definition,
        icon: concept.icon,
        matched: false,
        flipped: false,
      })
      // Carta con imagen
      gameCards.push({
        id: index * 2 + 1,
        pairId: index,
        type: "image",
        concept: concept.concept,
        definition: concept.definition,
        imageUrl: concept.imageUrl,
        icon: concept.icon,
        matched: false,
        flipped: false,
      })
    })
    setCards(shuffleArray(gameCards))
    setFlippedCards([])
    setMoves(0)
    setMatches(0)
    setTime(0)
    setIsPlaying(false)
    setGameWon(false)
  }

  const shuffleArray = (array: CardType[]) => {
    const newArray = [...array]
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[newArray[i], newArray[j]] = [newArray[j], newArray[i]]
    }
    return newArray
  }

  const handleCardClick = (id: number) => {
    if (!isPlaying) setIsPlaying(true)

    if (flippedCards.length === 2) return
    if (flippedCards.includes(id)) return
    if (cards.find((c) => c.id === id)?.matched) return

    playFlipSound()

    const newFlippedCards = [...flippedCards, id]
    setFlippedCards(newFlippedCards)

    setCards((prev) => prev.map((card) => (card.id === id ? { ...card, flipped: true } : card)))

    if (newFlippedCards.length === 2) {
      setMoves((prev) => prev + 1)
      const [firstId, secondId] = newFlippedCards
      const firstCard = cards.find((c) => c.id === firstId)
      const secondCard = cards.find((c) => c.id === secondId)

      if (firstCard?.pairId === secondCard?.pairId) {
        setTimeout(() => {
          playSuccessSound()
          setCards((prev) =>
            prev.map((card) => (card.id === firstId || card.id === secondId ? { ...card, matched: true } : card)),
          )
          setMatches((prev) => {
            const newMatches = prev + 1
            if (newMatches === concepts.length) {
              setGameWon(true)
              setIsPlaying(false)
            }
            return newMatches
          })
          setFlippedCards([])
        }, 600)
      } else {
        setTimeout(() => {
          playErrorSound()
          setCards((prev) =>
            prev.map((card) => (card.id === firstId || card.id === secondId ? { ...card, flipped: false } : card)),
          )
          setFlippedCards([])
        }, 1000)
      }
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <canvas
        ref={confettiCanvasRef}
        className="fixed inset-0 pointer-events-none z-50"
        style={{ width: "100%", height: "100%" }}
      />

      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-3 text-balance">🎮 Memorama de Computación</h1>
        <p className="text-lg text-muted-foreground text-balance">Aprende conceptos de Windows 11 mientras juegas</p>
      </div>

      <div className="flex flex-wrap justify-center gap-4 mb-8">
        <Card className="px-6 py-3 bg-card border-2">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-accent" />
            <div>
              <p className="text-xs text-muted-foreground">Movimientos</p>
              <p className="text-2xl font-bold text-foreground">{moves}</p>
            </div>
          </div>
        </Card>

        <Card className="px-6 py-3 bg-card border-2">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-success" />
            <div>
              <p className="text-xs text-muted-foreground">Parejas</p>
              <p className="text-2xl font-bold text-foreground">
                {matches}/{concepts.length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="px-6 py-3 bg-card border-2">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-secondary" />
            <div>
              <p className="text-xs text-muted-foreground">Tiempo</p>
              <p className="text-2xl font-bold text-foreground font-mono">{formatTime(time)}</p>
            </div>
          </div>
        </Card>

        <Button onClick={initializeGame} variant="outline" size="lg" className="border-2 bg-transparent">
          <RotateCcw className="w-4 h-4 mr-2" />
          Reiniciar
        </Button>
      </div>

      {gameWon && (
        <Card className="mb-8 p-6 bg-gradient-to-r from-success/20 to-primary/20 border-2 border-success">
          <div className="text-center animate-in zoom-in duration-500">
            <Trophy className="w-16 h-16 text-success mx-auto mb-3 animate-bounce" />
            <h2 className="text-3xl font-bold text-foreground mb-2">¡Felicidades! 🎉</h2>
            <p className="text-lg text-foreground">
              Completaste el juego en <span className="font-bold">{moves}</span> movimientos y{" "}
              <span className="font-bold">{formatTime(time)}</span>
            </p>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
        {cards.map((card) => (
          <Card
            key={card.id}
            onClick={() => handleCardClick(card.id)}
            className={`
              aspect-square cursor-pointer transition-all duration-300 hover:scale-105
              ${card.flipped || card.matched ? "bg-gradient-to-br from-primary to-secondary" : "bg-card hover:bg-muted"}
              ${card.matched ? "opacity-60 cursor-default" : ""}
              border-2 relative overflow-hidden group
            `}
          >
            <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center">
              {card.flipped || card.matched ? (
                <>
                  {card.type === "image" ? (
                    <div className="w-full h-full flex flex-col items-center justify-center">
                      <img
                        src={card.imageUrl || "/placeholder.svg"}
                        alt={card.concept}
                        className="w-full h-3/4 object-contain rounded-lg mb-2"
                      />
                      <h3 className="font-bold text-sm text-primary-foreground text-balance">{card.concept}</h3>
                    </div>
                  ) : (
                    <>
                      <div className="text-primary-foreground mb-2">{card.icon}</div>
                      <h3 className="font-bold text-sm md:text-base text-primary-foreground mb-1 text-balance">
                        {card.concept}
                      </h3>
                      <p className="text-xs text-primary-foreground/90 leading-tight text-balance">{card.definition}</p>
                    </>
                  )}
                </>
              ) : (
                <div className="text-6xl md:text-7xl group-hover:scale-110 transition-transform">💻</div>
              )}
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-8 text-center">
        <Card className="inline-block px-6 py-4 bg-muted/50">
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">Instrucciones:</span> Encuentra las parejas relacionando
            cada concepto con su imagen correspondiente
          </p>
        </Card>
      </div>
    </div>
  )
}
