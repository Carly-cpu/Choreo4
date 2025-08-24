import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Brain, Zap, RotateCcw, Settings, Music, Save, Upload, Download, Trash2 } from 'lucide-react';

const DanceBCIApp = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [brainActivity, setBrainActivity] = useState(0);
  const [currentDance, setCurrentDance] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [detectedMotions, setDetectedMotions] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [currentSong, setCurrentSong] = useState('');
  const [savedChoreographies, setSavedChoreographies] = useState({});
  const [selectedChoreography, setSelectedChoreography] = useState(null);
  const [playbackMode, setPlaybackMode] = useState('live'); // 'live' or 'playback'
  const [playbackPosition, setPlaybackPosition] = useState(0);
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const recordingStartTime = useRef(null);

  // 미리 정의된 음악 목록
  const availableSongs = [
    'Dynamite - BTS',
    'Shape of You - Ed Sheeran',
    'Blinding Lights - The Weeknd',
    'Gangnam Style - PSY',
    'Bad Guy - Billie Eilish',
    'Uptown Funk - Bruno Mars'
  ];

  // 가상의 뇌파 시뮬레이션
  useEffect(() => {
    if (!isConnected) return;

    const interval = setInterval(() => {
      const activity = Math.random() * 100;
      setBrainActivity(activity);

      // 뇌파 패턴에 따른 동작 감지 시뮬레이션
      if (activity > 70 && playbackMode === 'live') {
        const motions = ['spin', 'jump', 'wave', 'slide', 'freeze', 'moonwalk', 'robot', 'twist'];
        const detectedMotion = motions[Math.floor(Math.random() * motions.length)];
        setCurrentDance(detectedMotion);
        
        const newMotion = {
          motion: detectedMotion,
          timestamp: Date.now(),
          intensity: activity,
          relativeTime: isRecording && recordingStartTime.current 
            ? Date.now() - recordingStartTime.current 
            : 0
        };

        setDetectedMotions(prev => [...prev.slice(-4), newMotion]);
      }
    }, 500);

    return () => clearInterval(interval);
  }, [isConnected, playbackMode, isRecording]);

  // 안무 재생 모드
  useEffect(() => {
    if (playbackMode === 'playback' && selectedChoreography) {
      const choreography = savedChoreographies[selectedChoreography];
      if (!choreography) return;

      const interval = setInterval(() => {
        const currentTime = playbackPosition;
        const currentMotion = choreography.motions.find(motion => 
          Math.abs(motion.relativeTime - currentTime) < 1000
        );

        if (currentMotion) {
          setCurrentDance(currentMotion.motion);
          setBrainActivity(currentMotion.intensity);
        }

        setPlaybackPosition(prev => {
          const newPos = prev + 500;
          if (newPos > choreography.duration) {
            setPlaybackMode('live');
            setPlaybackPosition(0);
            return 0;
          }
          return newPos;
        });
      }, 500);

      return () => clearInterval(interval);
    }
  }, [playbackMode, selectedChoreography, playbackPosition, savedChoreographies]);

  // 3D 댄서 애니메이션
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    let animationFrame = 0;

    const drawDancer = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // 배경 그라디언트 (레코딩 중일 때 빨간색 효과)
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 200);
      if (isRecording) {
        gradient.addColorStop(0, 'rgba(239, 68, 68, 0.2)');
        gradient.addColorStop(1, 'rgba(147, 51, 234, 0.05)');
      } else if (playbackMode === 'playback') {
        gradient.addColorStop(0, 'rgba(34, 197, 94, 0.2)');
        gradient.addColorStop(1, 'rgba(79, 70, 229, 0.05)');
      } else {
        gradient.addColorStop(0, 'rgba(147, 51, 234, 0.1)');
        gradient.addColorStop(1, 'rgba(79, 70, 229, 0.05)');
      }
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 댄서 스틱 피규어
      const time = animationFrame * 0.1;
      const intensity = brainActivity / 100;

      // 머리
      ctx.beginPath();
      ctx.arc(centerX, centerY - 80, 20 + intensity * 5, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${280 + intensity * 60}, 70%, 60%)`;
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 몸통
      ctx.beginPath();
      ctx.moveTo(centerX, centerY - 60);
      ctx.lineTo(centerX + Math.sin(time * 2) * intensity * 10, centerY + 20);
      ctx.strokeStyle = `hsl(${260 + intensity * 80}, 70%, 50%)`;
      ctx.lineWidth = 8;
      ctx.stroke();

      // 동작별 애니메이션
      let armAngle1 = Math.sin(time) * 0.5;
      let armAngle2 = Math.cos(time) * 0.5;
      let legAngle1 = Math.sin(time * 1.5) * 0.3;
      let legAngle2 = Math.cos(time * 1.5) * 0.3;

      switch(currentDance) {
        case 'spin':
          armAngle1 = Math.sin(time * 4) * 1.2;
          armAngle2 = Math.cos(time * 4) * 1.2;
          break;
        case 'jump':
          const jumpOffset = Math.abs(Math.sin(time * 3)) * 30;
          ctx.translate(0, -jumpOffset);
          break;
        case 'wave':
          armAngle1 = Math.sin(time * 2 + 0) * 1.5;
          armAngle2 = Math.sin(time * 2 + 0.5) * 1.5;
          break;
        case 'slide':
          ctx.translate(Math.sin(time * 2) * 20, 0);
          break;
        case 'freeze':
          armAngle1 = 0.8;
          armAngle2 = -0.8;
          legAngle1 = 0;
          legAngle2 = 0;
          break;
        case 'moonwalk':
          ctx.translate(Math.sin(time) * 15, 0);
          legAngle1 = Math.sin(time * 2) * 0.8;
          legAngle2 = Math.cos(time * 2) * 0.8;
          break;
        case 'robot':
          armAngle1 = Math.floor(time * 2) % 2 === 0 ? 1.2 : -0.5;
          armAngle2 = Math.floor(time * 2) % 2 === 0 ? -0.5 : 1.2;
          break;
        case 'twist':
          const twistAngle = Math.sin(time * 3) * 0.5;
          ctx.translate(centerX, centerY);
          ctx.rotate(twistAngle);
          ctx.translate(-centerX, -centerY);
          break;
      }

      // 팔
      const armLength = 40;
      ctx.beginPath();
      ctx.moveTo(centerX, centerY - 20);
      ctx.lineTo(centerX - armLength * Math.cos(armAngle1), centerY - 20 - armLength * Math.sin(armAngle1));
      ctx.moveTo(centerX, centerY - 20);
      ctx.lineTo(centerX + armLength * Math.cos(armAngle2), centerY - 20 - armLength * Math.sin(armAngle2));
      ctx.strokeStyle = `hsl(${240 + intensity * 100}, 70%, 60%)`;
      ctx.lineWidth = 6;
      ctx.stroke();

      // 다리
      const legLength = 50;
      ctx.beginPath();
      ctx.moveTo(centerX, centerY + 20);
      ctx.lineTo(centerX - legLength * Math.sin(legAngle1), centerY + 20 + legLength * Math.cos(legAngle1));
      ctx.moveTo(centerX, centerY + 20);
      ctx.lineTo(centerX + legLength * Math.sin(legAngle2), centerY + 20 + legLength * Math.cos(legAngle2));
      ctx.strokeStyle = `hsl(${220 + intensity * 120}, 70%, 50%)`;
      ctx.lineWidth = 6;
      ctx.stroke();

      // 이펙트 파티클
      if (intensity > 0.5) {
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          const x = centerX + Math.random() * 100 - 50;
          const y = centerY + Math.random() * 100 - 50;
          const size = Math.random() * 3 + 1;
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${280 + Math.random() * 80}, 70%, 70%, 0.7)`;
          ctx.fill();
        }
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0); // 변형 초기화
    };

    const animate = () => {
      if (isPlaying || brainActivity > 30 || playbackMode === 'playback') {
        drawDancer();
        animationFrame++;
      }
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, currentDance, brainActivity, isRecording, playbackMode]);

  const connectBCI = () => {
    setIsConnected(!isConnected);
    if (!isConnected) {
      setBrainActivity(0);
      setCurrentDance('');
      setDetectedMotions([]);
    }
  };

  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
  };

  const resetSession = () => {
    setDetectedMotions([]);
    setCurrentDance('');
    setBrainActivity(0);
    setIsRecording(false);
    setPlaybackMode('live');
    setPlaybackPosition(0);
  };

  const startRecording = () => {
    if (!currentSong) {
      alert('Please select a song first!');
      return;
    }
    setIsRecording(true);
    setDetectedMotions([]);
    recordingStartTime.current = Date.now();
  };

  const stopRecording = () => {
    if (!isRecording) return;
    
    setIsRecording(false);
    const recordingDuration = Date.now() - recordingStartTime.current;
    
    const newChoreography = {
      song: currentSong,
      motions: [...detectedMotions],
      duration: recordingDuration,
      createdAt: new Date().toISOString(),
      totalMotions: detectedMotions.length
    };

    setSavedChoreographies(prev => ({
      ...prev,
      [`${currentSong}-${Date.now()}`]: newChoreography
    }));

    alert(`Choreography saved for "${currentSong}"!`);
  };

  const playChoreography = (choreographyKey) => {
    setSelectedChoreography(choreographyKey);
    setPlaybackMode('playback');
    setPlaybackPosition(0);
    setIsPlaying(true);
  };

  const deleteChoreography = (choreographyKey) => {
    setSavedChoreographies(prev => {
      const newChoreographies = { ...prev };
      delete newChoreographies[choreographyKey];
      return newChoreographies;
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white">
      {/* Header */}
      <div className="p-6 border-b border-white/20 backdrop-blur-lg bg-white/10">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-3">
            <Brain className="w-8 h-8 text-purple-300" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">
              NeuroChoreograph Pro
            </h1>
          </div>
          
          <div className="flex items-center space-x-4">
            {playbackMode === 'playback' && (
              <div className="px-3 py-1 bg-green-500/20 text-green-300 rounded-lg text-sm">
                Playback Mode
              </div>
            )}
            {isRecording && (
              <div className="px-3 py-1 bg-red-500/20 text-red-300 rounded-lg text-sm animate-pulse">
                Recording...
              </div>
            )}
            <button
              onClick={connectBCI}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                isConnected 
                  ? 'bg-green-500/20 text-green-300 border border-green-400/30' 
                  : 'bg-purple-500/20 text-purple-300 border border-purple-400/30 hover:bg-purple-500/30'
              }`}
            >
              <Zap className="w-4 h-4 inline mr-2" />
              {isConnected ? 'Connected' : 'Connect BCI'}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Main Visualization */}
          <div className="lg:col-span-2">
            <div className="bg-black/30 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Motion Visualization</h2>
                <div className="flex space-x-2">
                  <button
                    onClick={togglePlayback}
                    className="p-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 transition-colors"
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </button>
                  <button
                    onClick={resetSession}
                    className="p-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 transition-colors"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="relative bg-black/50 rounded-xl overflow-hidden">
                <canvas
                  ref={canvasRef}
                  width={600}
                  height={400}
                  className="w-full h-auto"
                />
                
                {currentDance && (
                  <div className="absolute top-4 left-4 px-3 py-2 bg-purple-500/80 rounded-lg text-sm font-medium">
                    {currentDance.charAt(0).toUpperCase() + currentDance.slice(1)}
                  </div>
                )}

                {playbackMode === 'playback' && selectedChoreography && (
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="bg-black/70 rounded-lg p-3">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm">{savedChoreographies[selectedChoreography]?.song}</span>
                        <span className="text-sm">
                          {Math.round(playbackPosition / 1000)}s / {Math.round(savedChoreographies[selectedChoreography]?.duration / 1000)}s
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-1">
                        <div 
                          className="bg-green-400 h-1 rounded-full transition-all duration-500"
                          style={{ width: `${(playbackPosition / savedChoreographies[selectedChoreography]?.duration) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Control Panel */}
          <div className="lg:col-span-1 space-y-6">
            {/* Music Selection & Recording */}
            <div className="bg-black/30 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
              <h3 className="text-lg font-semibold mb-4">
                <Music className="w-5 h-5 inline mr-2" />
                Music & Recording
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Select Song</label>
                  <select 
                    value={currentSong}
                    onChange={(e) => setCurrentSong(e.target.value)}
                    className="w-full bg-black/30 border border-white/20 rounded-lg p-2 text-white"
                  >
                    <option value="">Choose a song...</option>
                    {availableSongs.map(song => (
                      <option key={song} value={song}>{song}</option>
                    ))}
                  </select>
                </div>

                <div className="flex space-x-2">
                  {!isRecording ? (
                    <button
                      onClick={startRecording}
                      disabled={!currentSong || !isConnected}
                      className="flex-1 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 disabled:bg-gray-500/20 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Save className="w-4 h-4 inline mr-2" />
                      Record
                    </button>
                  ) : (
                    <button
                      onClick={stopRecording}
                      className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg text-sm font-medium transition-colors"
                    >
                      Stop Recording
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Brain Activity Monitor */}
            <div className="bg-black/30 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
              <h3 className="text-lg font-semibold mb-4">Brain Activity</h3>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-gray-300">Neural Signal</span>
                    <span className="text-sm font-medium">{Math.round(brainActivity)}%</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${brainActivity}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 text-center">
                  <div className="bg-black/30 rounded-lg p-3">
                    <div className="text-xl font-bold text-green-400">
                      {isConnected ? 'ACTIVE' : 'IDLE'}
                    </div>
                    <div className="text-xs text-gray-400">Status</div>
                  </div>
                  <div className="bg-black/30 rounded-lg p-3">
                    <div className="text-xl font-bold text-blue-400">
                      {detectedMotions.length}
                    </div>
                    <div className="text-xs text-gray-400">Motions</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Motions */}
            <div className="bg-black/30 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Motions</h3>
              
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {detectedMotions.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-4">
                    {isConnected ? 'Think of a dance move...' : 'Connect BCI to start'}
                  </p>
                ) : (
                  detectedMotions.slice().reverse().slice(0, 5).map((motion, index) => (
                    <div key={motion.timestamp} className="bg-black/30 rounded-lg p-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium capitalize">{motion.motion}</span>
                        <span className="text-xs text-gray-400">
                          {isRecording ? `+${Math.round(motion.relativeTime / 1000)}s` : new Date(motion.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Saved Choreographies */}
          <div className="lg:col-span-1">
            <div className="bg-black/30 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
              <h3 className="text-lg font-semibold mb-4">Saved Choreographies</h3>
              
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {Object.keys(savedChoreographies).length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-4">
                    No saved choreographies yet
                  </p>
                ) : (
                  Object.entries(savedChoreographies).map(([key, choreography]) => (
                    <div key={key} className="bg-black/30 rounded-lg p-3 border border-white/10">
                      <div className="mb-2">
                        <h4 className="font-medium text-sm">{choreography.song}</h4>
                        <p className="text-xs text-gray-400">
                          {choreography.totalMotions} motions • {Math.round(choreography.duration / 1000)}s
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(choreography.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      
                      <div className="flex space-x-2">
                        <button
                          onClick={() => playChoreography(key)}
                          className="flex-1 px-2 py-1 bg-green-500/20 hover:bg-green-500/30 rounded text-xs font-medium transition-colors"
                        >
                          <Play className="w-3 h-3 inline mr-1" />
                          Play
                        </button>
                        <button
                          onClick={() => deleteChoreography(key)}
                          className="px-2 py-1 bg-red-500/20 hover:bg-red-500/30 rounded text-xs font-medium transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
              
              {Object.keys(savedChoreographies).length > 0 && (
                <div className="mt-4 pt-4 border-t border-white/10">
                  <button className="w-full px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 rounded-lg text-sm font-medium transition-colors">
                    <Download className="w-4 h-4 inline mr-2" />
                    Export All
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DanceBCIApp;