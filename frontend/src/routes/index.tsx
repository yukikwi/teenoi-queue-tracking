import { createFileRoute } from "@tanstack/react-router";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text, Center, Environment } from "@react-three/drei";
import { useState, useRef, useMemo, useEffect, useCallback } from "react";
import * as THREE from "three";

interface QueueData {
  id: string;
  number: number;
  displayNumber: string;
  seat: number;
  lineId: string;
  lineDisplayName: string;
  status: string;
  sourceType: string;
  createdAt: string;
  remainingQueue: number;
  restaurant: {
    id: string;
    name: string;
    code: string;
    location: string;
    imageUrl: string;
    remainingQueue: number;
  };
  group: {
    id: string;
    name: string;
    abbreviation: string;
    minCapacity: number;
    maxCapacity: number;
    colorCode: string;
  };
}

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>) => ({
    queueId: (search.queueId as string) ?? "",
  }),
  component: RouteComponent,
});

// Animated person walking into restaurant
function WalkingPerson({
  position,
  delay = 0,
}: {
  position: [number, number, number];
  delay?: number;
}) {
  const meshRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef(0);
  const timeRef = useRef(0);

  useFrame((_state, delta) => {
    if (!meshRef.current) return;

    // Animated walking cycle using accumulated time
    timeRef.current += delta;
    const time = timeRef.current + delay;
    progressRef.current += delta * 0.3;

    if (progressRef.current >= 1) {
      progressRef.current = 0;
    }

    // Move person forward
    meshRef.current.position.z = position[2] + progressRef.current * 8;

    // Bob up and down while walking
    meshRef.current.position.y = position[1] + Math.sin(time * 5) * 0.1;

    // Swing arms
    meshRef.current.rotation.y = Math.sin(time * 3) * 0.1;

    const legSwing = progressRef.current * Math.PI * 4;

    if (leftLegRef.current) {
      leftLegRef.current.rotation.x = Math.sin(legSwing) * 0.5;
    }

    if (rightLegRef.current) {
      rightLegRef.current.rotation.x = Math.sin(legSwing + Math.PI) * 0.5;
    }
  });

  return (
    <group ref={meshRef} position={position}>
      {/* Body */}
      <mesh position={[0, 0.7, 0]}>
        <capsuleGeometry args={[0.2, 0.6, 4, 8]} />
        <meshStandardMaterial color="#4A90E2" />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial color="#FFD9B3" />
      </mesh>

      {/* Left Leg */}
      <mesh ref={leftLegRef} position={[-0.15, 0.2, 0]}>
        <capsuleGeometry args={[0.08, 0.4, 4, 8]} />
        <meshStandardMaterial color="#2C3E50" />
      </mesh>

      {/* Right Leg */}
      <mesh ref={rightLegRef} position={[0.15, 0.2, 0]}>
        <capsuleGeometry args={[0.08, 0.4, 4, 8]} />
        <meshStandardMaterial color="#2C3E50" />
      </mesh>
    </group>
  );
}

// Restaurant entrance
function Restaurant() {
  return (
    <group position={[0, 0, 6]}>
      {/* Building */}
      <mesh position={[0, 2, 0]}>
        <boxGeometry args={[6, 4, 1]} />
        <meshStandardMaterial color="#8B4513" />
      </mesh>

      {/* Door */}
      <mesh position={[0, 1, 0.51]}>
        <boxGeometry args={[1.2, 2.2, 0.1]} />
        <meshStandardMaterial color="#654321" />
      </mesh>

      {/* Door Handle */}
      <mesh position={[0.5, 1, 0.56]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#FFD700" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Roof */}
      <mesh position={[0, 4.2, 0]} rotation={[0, 0, 0]}>
        <boxGeometry args={[7, 0.4, 1.5]} />
        <meshStandardMaterial color="#A0522D" />
      </mesh>

      {/* Sign */}
      <Center position={[0, 5, 0.6]}>
        <Text
          fontSize={0.4}
          color="#FF6B6B"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#8B0000"
        >
          RESTAURANT
        </Text>
      </Center>
    </group>
  );
}

// 3D Scene Component
function Scene3D() {
  const people = useMemo(() => {
    return [
      { position: [-2, 0, -4] as [number, number, number], delay: 0 },
      { position: [0, 0, -6] as [number, number, number], delay: 1 },
      { position: [2, 0, -5] as [number, number, number], delay: 2 },
    ];
  }, []);

  return (
    <>
      <color attach="background" args={["#87CEEB"]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <pointLight position={[0, 5, 0]} intensity={0.5} />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#90EE90" />
      </mesh>

      {/* Path to restaurant */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[2, 12]} />
        <meshStandardMaterial color="#808080" />
      </mesh>

      <Restaurant />

      {people.map((person, i) => (
        <WalkingPerson key={i} position={person.position} delay={person.delay} />
      ))}

      <OrbitControls enablePan={false} minDistance={5} maxDistance={15} />
      <Environment preset="sunset" />
    </>
  );
}

function RouteComponent() {
  const { queueId } = Route.useSearch();
  const [inputId, setInputId] = useState(queueId);
  const [queueData, setQueueData] = useState<QueueData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followedQueueId, setFollowedQueueId] = useState("");
  const [followMessage, setFollowMessage] = useState<string | null>(null);
  const previousRemainingQueueRef = useRef<number | null>(null);

  const pushQueueNotification = useCallback(
    (previousQueue: number, nextQueue: number, data: QueueData) => {
      if (
        typeof window === "undefined" ||
        !("Notification" in window) ||
        Notification.permission !== "granted"
      ) {
        return;
      }

      const title = `Queue update: ${data.displayNumber}`;
      const body = `Queues ahead changed from ${previousQueue} to ${nextQueue} at ${data.restaurant.name}`;

      new Notification(title, {
        body,
        tag: `queue-${data.id}`,
      });
    },
    [],
  );

  const fetchQueue = useCallback(
    async (id: string, options?: { silent?: boolean; notifyOnChange?: boolean }) => {
      const { silent = false, notifyOnChange = false } = options ?? {};

      if (!id) return;
      if (!silent) setLoading(true);
      setError(null);

      try {
        const res = await fetch(`http://localhost:3000/queue/${id}`);
        if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`);
        const data: QueueData = await res.json();

        const previousRemainingQueue = previousRemainingQueueRef.current;

        setQueueData(data);

        if (
          notifyOnChange &&
          previousRemainingQueue !== null &&
          previousRemainingQueue !== data.remainingQueue
        ) {
          pushQueueNotification(previousRemainingQueue, data.remainingQueue, data);
        }

        previousRemainingQueueRef.current = data.remainingQueue;
        return data;
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to fetch queue");
        if (!silent) {
          setQueueData(null);
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [pushQueueNotification],
  );

  useEffect(() => {
    if (!queueId) return;

    setInputId(queueId);
    void fetchQueue(queueId);
  }, [fetchQueue, queueId]);

  useEffect(() => {
    if (!isFollowing || !followedQueueId) return;

    const intervalId = window.setInterval(() => {
      void fetchQueue(followedQueueId, { silent: true, notifyOnChange: true });
    }, 3000);

    return () => window.clearInterval(intervalId);
  }, [fetchQueue, followedQueueId, isFollowing]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void fetchQueue(inputId.trim());
  };

  const handleFollow = async () => {
    const trimmedId = inputId.trim();

    if (!trimmedId) {
      setError("Please enter a queue ID");
      setFollowMessage(null);
      setIsFollowing(false);
      return;
    }

    let notificationsEnabled = false;

    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "granted") {
        notificationsEnabled = true;
      } else if (Notification.permission !== "denied") {
        notificationsEnabled = (await Notification.requestPermission()) === "granted";
      }
    }

    previousRemainingQueueRef.current = null;
    const data = await fetchQueue(trimmedId);

    if (!data) {
      setIsFollowing(false);
      setFollowMessage(null);
      return;
    }

    setFollowedQueueId(trimmedId);
    setIsFollowing(true);
    setFollowMessage(
      notificationsEnabled
        ? `Following ${trimmedId}. Notifications are enabled.`
        : `Following ${trimmedId}. Notifications are unavailable or blocked.`,
    );
  };

  const handleStopFollowing = () => {
    setIsFollowing(false);
    setFollowedQueueId("");
    setFollowMessage("Following stopped.");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">Queue Tracking System</h1>

        {/* Search Input */}
        <form onSubmit={handleSearch} className="mb-8 max-w-2xl mx-auto">
          <div className="flex flex-col gap-3 md:flex-row">
            <input
              type="text"
              value={inputId}
              onChange={(e) => setInputId(e.target.value)}
              placeholder="Enter Queue ID"
              className="text-black flex-1 border border-gray-300 rounded-full px-5 py-3 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-full shadow-lg transition"
            >
              {loading ? "Loading…" : "Search"}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                void handleFollow();
              }}
              className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-full shadow-lg transition"
            >
              {isFollowing && followedQueueId === inputId.trim() ? "Following" : "Follow"}
            </button>
            {isFollowing && (
              <button
                type="button"
                onClick={handleStopFollowing}
                className="bg-white hover:bg-gray-50 text-gray-700 font-bold py-3 px-6 rounded-full shadow-lg border border-gray-300 transition"
              >
                Stop
              </button>
            )}
          </div>

          {followMessage && (
            <div className="mt-3 rounded-2xl bg-white/80 px-4 py-3 text-sm text-center text-gray-700 shadow-sm">
              {followMessage}
            </div>
          )}
        </form>

        {/* Error */}
        {error && (
          <div className="max-w-md mx-auto mb-6 bg-red-100 text-red-700 rounded-xl px-5 py-4 text-center">
            {error}
          </div>
        )}

        {/* Queue Information Dashboard */}
        {queueData && (
          <>
            {/* Restaurant Info */}
            <div className="flex items-center gap-4 bg-white rounded-2xl shadow-xl p-6 mb-6">
              <img
                src={queueData.restaurant.imageUrl}
                alt={queueData.restaurant.name}
                className="w-16 h-16 rounded-xl object-cover"
              />
              <div>
                <div className="text-xl font-bold text-gray-800">{queueData.restaurant.name}</div>
                <div className="text-sm text-gray-500">{queueData.restaurant.location}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Remaining Queues */}
              <div className="bg-white rounded-2xl shadow-xl p-8 transform transition hover:scale-105">
                <div className="text-center">
                  <p className="text-gray-600 text-lg mb-2">Queues Ahead of You</p>
                  <div className="text-6xl font-bold text-blue-600 mb-4">
                    {queueData.remainingQueue}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-gray-500">
                    <span className="text-sm font-medium">{queueData.lineDisplayName}</span>
                  </div>
                </div>
              </div>

              {/* Current Queue Number */}
              <div
                className="rounded-2xl shadow-xl p-8 transform transition hover:scale-105"
                style={{
                  background: `linear-gradient(135deg, ${queueData.group.colorCode}, #a855f7)`,
                }}
              >
                <div className="text-center">
                  <p className="text-white text-lg mb-2">Your Queue Number</p>
                  <div className="text-7xl font-bold text-white mb-4 tracking-wider">
                    {queueData.displayNumber}
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2 inline-block">
                    <span className="text-white text-sm font-medium capitalize">
                      {queueData.status}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="mb-8 grid grid-cols-3 gap-4 text-center">
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4">
                <div className="text-2xl font-bold text-gray-800">{queueData.seat}</div>
                <div className="text-sm text-gray-600">Seats</div>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4">
                <div className="text-2xl font-bold text-gray-800">
                  {queueData.restaurant.remainingQueue}
                </div>
                <div className="text-sm text-gray-600">Total in Queue</div>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4">
                <div className="text-2xl font-bold text-gray-800">
                  {queueData.group.minCapacity}–{queueData.group.maxCapacity}
                </div>
                <div className="text-sm text-gray-600">Group Size ({queueData.group.name})</div>
              </div>
            </div>
          </>
        )}

        {/* 3D Animation Section */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
            <h2 className="text-2xl font-bold text-white">Live Restaurant View</h2>
            <p className="text-blue-100 text-sm">Watch customers entering the restaurant</p>
          </div>
          <div className="h-[500px] bg-gray-100">
            <Canvas
              camera={{ position: [0, 3, -8], fov: 60 }}
              gl={{
                antialias: true,
                powerPreference: "high-performance",
              }}
            >
              <Scene3D />
            </Canvas>
          </div>
        </div>
      </div>
    </div>
  );
}
