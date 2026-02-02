'use client';

import { useState } from 'react';
import { VOICE_SCRIPTS, getScriptsByCategory, type VoiceScript } from '@/app/data/voice-scripts';
import { generateVoiceMessage } from '@/app/lib/voice-actions';
import { Play, Pause, Download, Loader2, Check } from 'lucide-react';

interface GeneratedAudio {
  scriptId: string;
  url: string;
  saved: boolean;
}

export default function VoiceGeneratorPage() {
  const [generatedAudios, setGeneratedAudios] = useState<Record<string, GeneratedAudio>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [playing, setPlaying] = useState<string | null>(null);
  const [saved, setSaved] = useState<Set<string>>(new Set());

  const categorizedScripts = getScriptsByCategory();

  const handleGenerate = async (script: VoiceScript) => {
    setLoading((prev) => ({ ...prev, [script.id]: true }));
    
    try {
      const result = await generateVoiceMessage(script.text);
      
      if (result.success && result.url) {
        setGeneratedAudios((prev) => ({
          ...prev,
          [script.id]: {
            scriptId: script.id,
            url: result.url!,
            saved: false,
          },
        }));
      } else {
        alert(`Error: ${result.error || 'Failed to generate voice message'}`);
      }
    } catch (error: any) {
      console.error('Error generating voice:', error);
      alert(`Error: ${error.message || 'Failed to generate voice message'}`);
    } finally {
      setLoading((prev) => ({ ...prev, [script.id]: false }));
    }
  };

  const handlePlay = (scriptId: string) => {
    const audioElement = document.getElementById(`audio-${scriptId}`) as HTMLAudioElement;
    
    if (!audioElement) return;

    if (playing === scriptId) {
      // Pause if currently playing
      audioElement.pause();
      setPlaying(null);
    } else {
      // Stop any currently playing audio
      if (playing) {
        const currentAudio = document.getElementById(`audio-${playing}`) as HTMLAudioElement;
        if (currentAudio) {
          currentAudio.pause();
          currentAudio.currentTime = 0;
        }
      }
      // Play new audio
      audioElement.play();
      setPlaying(scriptId);
    }
  };

  const handleSave = (scriptId: string) => {
    setSaved((prev) => new Set([...prev, scriptId]));
    setGeneratedAudios((prev) => ({
      ...prev,
      [scriptId]: {
        ...prev[scriptId],
        saved: true,
      },
    }));
    console.log('Saved voice message:', scriptId, generatedAudios[scriptId]?.url);
  };

  const handleDownload = (scriptId: string) => {
    const audio = generatedAudios[scriptId];
    if (audio) {
      const link = document.createElement('a');
      link.href = audio.url;
      link.download = `voice-${scriptId}.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Voice Message Generator</h1>
          <p className="text-zinc-400">Generate voice messages using ElevenLabs for your characters</p>
        </div>

        {Object.entries(categorizedScripts).map(([category, scripts]) => (
          <div key={category} className="mb-12">
            <h2 className="text-2xl font-semibold text-violet-400 mb-4 border-b border-white/10 pb-2">
              {category}
            </h2>
            
            <div className="space-y-6">
              {scripts.map((script) => {
                const audio = generatedAudios[script.id];
                const isLoading = loading[script.id];
                const isPlaying = playing === script.id;
                const isSaved = saved.has(script.id);

                return (
                  <div
                    key={script.id}
                    className="rounded-xl border border-white/10 bg-zinc-900/50 p-6 backdrop-blur-sm"
                  >
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="flex-1">
                        <p className="text-zinc-300 leading-relaxed whitespace-pre-wrap">
                          {script.text}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleGenerate(script)}
                          disabled={isLoading}
                          className="px-4 py-2 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold hover:from-violet-700 hover:to-fuchsia-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Generating...
                            </>
                          ) : (
                            'Generate'
                          )}
                        </button>
                      </div>
                    </div>

                    {audio && (
                      <div className="mt-4 p-4 rounded-lg bg-zinc-800/50 border border-white/5">
                        <div className="flex items-center gap-4 mb-3">
                          <audio
                            id={`audio-${script.id}`}
                            src={audio.url}
                            onEnded={() => setPlaying(null)}
                            onPause={() => setPlaying(null)}
                            className="hidden"
                          />
                          <button
                            onClick={() => handlePlay(script.id)}
                            className="flex items-center justify-center w-10 h-10 rounded-full bg-violet-600 hover:bg-violet-700 text-white transition-colors"
                            aria-label={isPlaying ? 'Pause' : 'Play'}
                          >
                            {isPlaying ? (
                              <Pause className="h-5 w-5" />
                            ) : (
                              <Play className="h-5 w-5 ml-0.5" />
                            )}
                          </button>
                          <button
                            onClick={() => handleDownload(script.id)}
                            className="flex items-center justify-center w-10 h-10 rounded-full bg-zinc-700 hover:bg-zinc-600 text-white transition-colors"
                            aria-label="Download"
                          >
                            <Download className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() => handleSave(script.id)}
                            disabled={isSaved}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                              isSaved
                                ? 'bg-emerald-600/50 text-emerald-300 cursor-not-allowed'
                                : 'bg-zinc-700 hover:bg-zinc-600 text-white'
                            }`}
                          >
                            {isSaved ? (
                              <>
                                <Check className="h-4 w-4" />
                                Saved
                              </>
                            ) : (
                              'Save'
                            )}
                          </button>
                          <span className="text-sm text-zinc-400 ml-auto">
                            {audio.url}
                          </span>
                        </div>
                        <div className="text-xs text-zinc-500">
                          Audio generated successfully. Click play to preview or download to save.
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
