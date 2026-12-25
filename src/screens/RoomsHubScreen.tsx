import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Users,
  Swords,
  MessageSquare,
  Timer,
  Plus,
  Send,
  Trophy,
  Flag,
  CheckCircle2,
  XCircle,
  Loader2,
  LogOut,
  Zap,
  RefreshCw,
  Crown,
} from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card, ProgressBar } from '@/src/components/ui/Card';
import { Modal } from '@/src/components/ui/Overlay';
import { UserAvatar } from '@/src/components/ui/UserAvatar';
import { hubApi, type ChatMsg, type RoomItem } from '@/src/lib/api/hub';
import { useAuthStore } from '@/src/stores/authStore';

type RoomsTab = 'rooms' | 'battles' | 'chat';

const KIND_LABELS: Record<string, string> = {
  study: 'غرفة دراسة',
  challenge: 'تحدي جماعي',
  battle_1v1: 'معركة 1v1',
  group: 'مجموعة دراسة',
};

const MODE_LABELS: Record<string, string> = {
  fastest: 'من الأسرع؟',
  accuracy: 'من الأدق؟',
  xp_race: 'من الأكثر XP؟',
  survival: 'تحدي البقاء',
};

export const RoomsHubScreen: React.FC<{ onToast: (m: string, k?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const { user } = useAuthStore();
  const [tab, setTab] = useState<RoomsTab>('rooms');
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [activeRoom, setActiveRoom] = useState<RoomItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);

  // Create room form
  const [newRoom, setNewRoom] = useState({
    titleAr: '',
    descriptionAr: '',
    kind: 'study' as RoomItem['kind'],
    mode: 'fastest' as NonNullable<RoomItem['mode']>,
    topic: 'إنجليزية عامة',
    cefr: 'B1',
    maxMembers: 30,
    goalLessons: 30,
    pomodoroMinutes: 25,
  });

  // Live Quiz state inside active challenge/battle room
  const [qIdx, setQIdx] = useState(0);
  const [qResult, setQResult] = useState<{ correct: boolean; correctAnswer: string; gained: number } | null>(null);
  const [quizDone, setQuizDone] = useState(false);
  const qStartRef = useRef(Date.now());
  const [nowTick, setNowTick] = useState(Date.now());

  // Chat state (global or room:<id>)
  const [chatMsgs, setChatMsgs] = useState<ChatMsg[]>([]);
  const [chatText, setChatText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [matchLoading, setMatchLoading] = useState(false);

  const activeChannel = activeRoom ? `room:${activeRoom.id}` : 'global';

  const loadRooms = useCallback(async () => {
    try {
      const res = await hubApi.getRooms('all');
      setRooms(res.rooms);
      if (activeRoom) {
        const updated = res.rooms.find((r) => r.id === activeRoom.id);
        if (updated) setActiveRoom(updated);
      }
    } catch {
      // silent refresh
    } finally {
      setLoading(false);
    }
  }, [activeRoom?.id]);

  const loadChat = useCallback(async () => {
    try {
      const res = await hubApi.getChat(activeChannel);
      setChatMsgs(res.messages);
    } catch {
      // silent
    }
  }, [activeChannel]);

  useEffect(() => {
    void loadRooms();
    const id = setInterval(() => void loadRooms(), 5000);
    return () => clearInterval(id);
  }, [loadRooms]);

  useEffect(() => {
    void loadChat();
    const id = setInterval(() => void loadChat(), 4000);
    return () => clearInterval(id);
  }, [loadChat]);

  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const handleJoinRoom = async (room: RoomItem) => {
    try {
      const res = await hubApi.joinRoom(room.id);
      setActiveRoom(res.room);
      setQIdx(0);
      setQResult(null);
      setQuizDone(false);
      qStartRef.current = Date.now();
      onToast(`انضممت إلى: ${res.room.titleAr}`, 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر دخول الغرفة.', 'error');
    }
  };

  const handleLeaveRoom = async () => {
    if (!activeRoom) return;
    await hubApi.leaveRoom(activeRoom.id).catch(() => {});
    setActiveRoom(null);
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoom.titleAr.trim()) {
      onToast('أدخل اسم الغرفة.', 'error');
      return;
    }
    try {
      const res = await hubApi.createRoom(newRoom);
      setCreateOpen(false);
      setNewRoom({ ...newRoom, titleAr: '', descriptionAr: '' });
      setActiveRoom(res.room);
      setQIdx(0);
      setQResult(null);
      setQuizDone(false);
      qStartRef.current = Date.now();
      void loadRooms();
      onToast('تم إنشاء الغرفة الجماعية بنجاح!', 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر إنشاء الغرفة.', 'error');
    }
  };

  const handleMatchmake = async () => {
    setMatchLoading(true);
    try {
      const res = await hubApi.matchmakeBattle();
      setActiveRoom(res.room);
      setQIdx(0);
      setQResult(null);
      setQuizDone(false);
      qStartRef.current = Date.now();
      onToast(
        res.matched ? 'تم العثور على منافس! ابدأ المعركة الآن.' : 'تم فتح غرفة معركة 1v1 لك — ابدأ فورًا!',
        'success'
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر بدء المطابقة.', 'error');
    } finally {
      setMatchLoading(false);
    }
  };

  const handleAnswer = async (opt: string) => {
    if (!activeRoom || qResult) return;
    const responseMs = Date.now() - qStartRef.current;
    try {
      const res = await hubApi.answerRoomQuestion(activeRoom.id, {
        questionIndex: qIdx,
        answer: opt,
        responseMs,
      });
      setActiveRoom(res.room);
      setQResult({ correct: res.correct, correctAnswer: res.correctAnswer, gained: res.gained });
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر تسجيل الإجابة.', 'error');
    }
  };

  const handleNextQ = () => {
    if (!activeRoom) return;
    if (qIdx + 1 >= activeRoom.questions.length) {
      setQuizDone(true);
      onToast('أنهيت جميع الأسئلة! تحقق من ترتيبك في الغرفة.', 'success');
    } else {
      setQIdx((i) => i + 1);
      setQResult(null);
      qStartRef.current = Date.now();
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    setSendingMsg(true);
    try {
      const res = await hubApi.sendChat(activeChannel, chatText.trim());
      setChatMsgs((prev) => [...prev, res.message]);
      setChatText('');
      if (res.flagged) onToast('تمت تصفية بعض الكلمات غير المناسبة تلقائيًا.', 'info');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر إرسال الرسالة.', 'error');
    } finally {
      setSendingMsg(false);
    }
  };

  const handleReportMsg = async (msgId: string) => {
    await hubApi.sendReport({ targetType: 'message', targetId: msgId, reasonAr: 'رسالة غير مناسبة في الدردشة' });
    onToast('تم إرسال البلاغ للإدارة للمراجعة.', 'success');
  };

  // Active Room View
  if (activeRoom) {
    const pomLeftSec = activeRoom.pomodoroEndsAt
      ? Math.max(0, Math.round((new Date(activeRoom.pomodoroEndsAt).getTime() - nowTick) / 1000))
      : 0;
    const pomMin = Math.floor(pomLeftSec / 60);
    const pomSec = pomLeftSec % 60;
    const sortedMembers = [...activeRoom.members].sort((a, b) => b.score - a.score);
    const currentQ = activeRoom.questions[qIdx];
    const progressPct =
      activeRoom.goalLessons && activeRoom.goalLessons > 0
        ? Math.min(100, Math.round(((activeRoom.completedLessons || 0) / activeRoom.goalLessons) * 100))
        : 0;

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#1A2B32]">
          <div>
            <span className="rounded-lg bg-[#1CB0F6] px-2.5 py-0.5 text-[11px] font-black text-white">
              {KIND_LABELS[activeRoom.kind] || activeRoom.kind}
            </span>
            <h1 className="mt-1 text-2xl font-black text-[#3C3C3C] dark:text-white">{activeRoom.titleAr}</h1>
            <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
              كود الدعوة: <span className="font-en font-black text-[#58CC02]">{activeRoom.inviteCode}</span> · {activeRoom.members.length}/{activeRoom.maxMembers} عضو
            </p>
          </div>
          <Button3D variant="danger" size="sm" onClick={() => void handleLeaveRoom()}>
            <LogOut className="h-4 w-4" />
            مغادرة الغرفة
          </Button3D>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {/* Main Activity Column */}
          <div className="space-y-4 lg:col-span-2">
            {(activeRoom.kind === 'study' || activeRoom.kind === 'group') && (
              <Card className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Timer className="h-6 w-6 text-[#FF9600]" />
                    <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">مؤقت بومودورو المشترك</h2>
                  </div>
                  <span className="rounded-2xl bg-[#FFF4E0] px-4 py-1.5 text-2xl font-black text-[#CC7700] font-en dark:bg-[#3A2B14] dark:text-[#FFCA6B]">
                    {pomLeftSec > 0 ? `${String(pomMin).padStart(2, '0')}:${String(pomSec).padStart(2, '0')}` : `${activeRoom.pomodoroMinutes || 25}:00`}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button3D
                    variant="primary"
                    size="sm"
                    onClick={async () => {
                      const res = await hubApi.pomodoroAction(activeRoom.id, { action: 'start', minutes: 25 });
                      setActiveRoom(res.room);
                      onToast('بدأ مؤقت الدراسة المشترك (25 دقيقة)!', 'success');
                    }}
                  >
                    بدء 25 دقيقة
                  </Button3D>
                  <Button3D
                    variant="secondary"
                    size="sm"
                    onClick={async () => {
                      const res = await hubApi.pomodoroAction(activeRoom.id, { action: 'stop' });
                      setActiveRoom(res.room);
                    }}
                  >
                    إيقاف المؤقت
                  </Button3D>
                  <Button3D
                    variant="accent"
                    size="sm"
                    onClick={async () => {
                      const res = await hubApi.pomodoroAction(activeRoom.id, { action: 'lesson_done' });
                      setActiveRoom(res.room);
                      onToast('أحسنت! أضفت درسًا لتقدم المجموعة.', 'success');
                    }}
                  >
                    + سجّل درسًا مكتملًا
                  </Button3D>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-extrabold text-[#777777] dark:text-[#EEF4F8]">
                    <span>هدف المجموعة</span>
                    <span>
                      {activeRoom.completedLessons || 0} / {activeRoom.goalLessons || 30} درس ({progressPct}%)
                    </span>
                  </div>
                  <ProgressBar value={progressPct} color="#58CC02" />
                </div>
              </Card>
            )}

            {(activeRoom.kind === 'challenge' || activeRoom.kind === 'battle_1v1') && activeRoom.questions.length > 0 && (
              <Card className="space-y-4">
                {quizDone ? (
                  <div className="space-y-3 py-6 text-center">
                    <Crown className="mx-auto h-12 w-12 text-[#FFC800]" />
                    <h2 className="text-2xl font-black text-[#3C3C3C] dark:text-white">انتهت الجولة!</h2>
                    <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
                      المتصدر حاليًا: <span className="font-black text-[#58CC02]">{sortedMembers[0]?.displayName || 'أنت'}</span> ({sortedMembers[0]?.score || 0} نقطة)
                    </p>
                    <Button3D
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setQIdx(0);
                        setQResult(null);
                        setQuizDone(false);
                        qStartRef.current = Date.now();
                      }}
                    >
                      إعادة الجولة
                    </Button3D>
                  </div>
                ) : (
                  currentQ && (
                    <>
                      <div className="flex items-center justify-between text-xs font-black text-[#777777] dark:text-[#EEF4F8]">
                        <span>
                          السؤال {qIdx + 1} من {activeRoom.questions.length}
                        </span>
                        <span className="rounded-lg bg-[#FF9600] px-2.5 py-0.5 text-white">
                          {MODE_LABELS[activeRoom.mode || 'fastest']}
                        </span>
                      </div>
                      <h3 className="text-xl font-black text-[#3C3C3C] dark:text-white">{currentQ.promptAr}</h3>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {currentQ.options.map((opt) => {
                          const isCorrectOpt = qResult && opt === qResult.correctAnswer;
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={Boolean(qResult)}
                              onClick={() => void handleAnswer(opt)}
                              className={`btn-3d rounded-2xl border-2 px-4 py-3.5 text-sm font-extrabold transition-all ${
                                isCorrectOpt
                                  ? 'border-[#58A700] bg-[#58CC02] text-white'
                                  : 'border-[#E5E5E5] bg-white text-[#3C3C3C] hover:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {qResult && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3 dark:border-[#37464F] dark:bg-[#131F24]">
                          <div className="flex items-center gap-2 text-sm font-black">
                            {qResult.correct ? (
                              <>
                                <CheckCircle2 className="h-5 w-5 text-[#58CC02]" />
                                <span className="text-[#58CC02]">إجابة صحيحة! +{qResult.gained} نقطة</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="h-5 w-5 text-[#FF4B4B]" />
                                <span className="text-[#FF4B4B]">الصحيح: {qResult.correctAnswer}</span>
                              </>
                            )}
                          </div>
                          <Button3D variant="accent" size="sm" onClick={handleNextQ}>
                            {qIdx + 1 >= activeRoom.questions.length ? 'عرض النتيجة' : 'السؤال التالي'}
                          </Button3D>
                        </div>
                      )}
                    </>
                  )
                )}
              </Card>
            )}

            {/* Room Live Chat */}
            <Card className="space-y-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-[#1CB0F6]" />
                <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">دردشة الغرفة المباشرة</h3>
              </div>
              <div className="max-h-64 space-y-2 overflow-y-auto pl-1">
                {chatMsgs.length === 0 ? (
                  <p className="py-6 text-center text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                    ابدأ المحادثة مع أعضاء الغرفة!
                  </p>
                ) : (
                  chatMsgs.map((m) => (
                    <div key={m.id} className="flex items-start gap-2.5 rounded-2xl bg-[#F7F7F7] p-2.5 dark:bg-[#131F24]">
                      <UserAvatar avatar={m.senderAvatar} name={m.senderDisplayName} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-[#3C3C3C] dark:text-white">{m.senderDisplayName}</span>
                          {m.senderTitle && (
                            <span className="rounded bg-[#FFC800] px-1.5 py-0.5 text-[10px] font-black text-[#3C3C3C]">
                              {m.senderTitle}
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-bold text-[#3C3C3C] dark:text-[#EEF4F8]">{m.text}</p>
                      </div>
                      <button
                        type="button"
                        title="إبلاغ"
                        onClick={() => void handleReportMsg(m.id)}
                        className="text-[#AFAFAF] hover:text-[#FF4B4B]"
                      >
                        <Flag className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={handleSendChat} className="flex gap-2">
                <input
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  placeholder="اكتب رسالة لأعضاء الغرفة..."
                  className="flex-1 rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                />
                <Button3D type="submit" variant="accent" size="sm" disabled={sendingMsg}>
                  <Send className="h-4 w-4" />
                </Button3D>
              </form>
            </Card>
          </div>

          {/* Room Live Leaderboard Sidebar */}
          <Card className="space-y-3 h-fit">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-[#FFC800]" />
              <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">الأعضاء والترتيب الحي</h3>
            </div>
            <div className="space-y-2">
              {sortedMembers.map((m, idx) => (
                <div
                  key={m.userId}
                  className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-2.5 dark:border-[#37464F] dark:bg-[#131F24]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-5 text-center text-xs font-black text-[#FF9600]">#{idx + 1}</span>
                    <UserAvatar avatar={m.avatar} name={m.displayName} frame={m.avatarFrame} size="sm" />
                    <span className="truncate text-xs font-black text-[#3C3C3C] dark:text-white">{m.displayName}</span>
                  </div>
                  <span className="text-xs font-black text-[#58CC02]">{m.score} نقطة</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#1A2B32]">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1CB0F6] text-white">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-white">الغرف الجماعية والمعارك المباشرة</h1>
            <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
              ادرس مع أصدقائك، نافس في معارك 1v1، وشارك في الدردشة العامة
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button3D variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            إنشاء غرفة
          </Button3D>
          <Button3D variant="secondary" size="sm" onClick={() => void loadRooms()}>
            <RefreshCw className="h-4 w-4" />
          </Button3D>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'rooms' as const, label: 'غرف الدراسة والتحدي', icon: Users },
          { id: 'battles' as const, label: 'معارك 1v1 (ELO)', icon: Swords },
          { id: 'chat' as const, label: 'الدردشة العامة', icon: MessageSquare },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`btn-3d inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold ${
                active
                  ? 'border-[#1899D6] bg-[#1CB0F6] text-white'
                  : 'border-[#E5E5E5] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'rooms' && (
        loading ? (
          <Card className="flex items-center justify-center gap-2 py-12">
            <Loader2 className="h-5 w-5 animate-spin text-[#1CB0F6]" />
            <span className="font-bold dark:text-white">جارٍ تحميل الغرف...</span>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {rooms.map((r) => (
              <Card key={r.id} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-[#DDF4FF] px-2.5 py-0.5 text-[11px] font-black text-[#1899D6] dark:bg-[#1C3A4A] dark:text-[#9CE0FF]">
                      {KIND_LABELS[r.kind] || r.kind}
                    </span>
                    <span className="text-xs font-extrabold text-[#777777] dark:text-[#EEF4F8]">
                      {r.members.length}/{r.maxMembers}
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-black text-[#3C3C3C] dark:text-white">{r.titleAr}</h3>
                  <p className="mt-1 text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">{r.descriptionAr || r.topic}</p>
                </div>
                <Button3D variant="primary" size="sm" fullWidth onClick={() => void handleJoinRoom(r)}>
                  دخول الغرفة
                </Button3D>
              </Card>
            ))}
          </div>
        )
      )}

      {tab === 'battles' && (
        <Card className="mx-auto max-w-xl space-y-4 py-10 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#FF4B4B] text-white shadow-lg">
            <Swords className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-black text-[#3C3C3C] dark:text-white">معركة 1v1 المباشرة</h2>
          <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
            تصنيفك الحالي: <span className="font-black text-[#FFC800]">{user?.elo ?? 1200} ELO</span> · نظام مطابقة ذكي يجمعك بمنافس قريب من مستواك في 5 أسئلة سريعة!
          </p>
          <Button3D variant="danger" size="lg" onClick={() => void handleMatchmake()} disabled={matchLoading}>
            {matchLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Zap className="h-5 w-5" />}
            ابدأ معركة 1v1 الآن
          </Button3D>
        </Card>
      )}

      {tab === 'chat' && (
        <Card className="space-y-4">
          <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">الدردشة العامة للمتعلمين</h2>
          <div className="max-h-96 space-y-2.5 overflow-y-auto pl-1">
            {chatMsgs.length === 0 ? (
              <p className="py-10 text-center text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
                كن أول من يرحّب بالمتعلمين اليوم!
              </p>
            ) : (
              chatMsgs.map((m) => (
                <div key={m.id} className="flex items-start gap-2.5 rounded-2xl border border-[#E5E5E5] bg-[#F7F7F7] p-3 dark:border-[#37464F] dark:bg-[#131F24]">
                  <UserAvatar avatar={m.senderAvatar} name={m.senderDisplayName} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-black text-[#3C3C3C] dark:text-white">{m.senderDisplayName}</span>
                      {m.senderRole === 'admin' && (
                        <span className="rounded bg-[#FFC800] px-1.5 py-0.5 text-[10px] font-black text-[#3C3C3C]">أدمن</span>
                      )}
                      {m.senderTitle && (
                        <span className="rounded bg-[#CE82FF] px-1.5 py-0.5 text-[10px] font-black text-white">
                          {m.senderTitle}
                        </span>
                      )}
                      <span className="text-[10px] font-bold text-[#AFAFAF] dark:text-[#D5E3EB]">
                        {new Date(m.createdAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-bold text-[#3C3C3C] dark:text-white">{m.text}</p>
                  </div>
                  <button
                    type="button"
                    title="إبلاغ عن الرسالة"
                    onClick={() => void handleReportMsg(m.id)}
                    className="text-[#AFAFAF] hover:text-[#FF4B4B]"
                  >
                    <Flag className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
          <form onSubmit={handleSendChat} className="flex gap-2">
            <input
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="اكتب رسالتك في الدردشة العامة..."
              className="flex-1 rounded-xl border-2 border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
            />
            <Button3D type="submit" variant="primary" size="sm" disabled={sendingMsg}>
              <Send className="h-4 w-4" />
              إرسال
            </Button3D>
          </form>
        </Card>
      )}

      {/* Create Room Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="إنشاء غرفة جماعية جديدة">
        <form onSubmit={handleCreateRoom} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-black dark:text-white">اسم الغرفة</label>
            <input
              value={newRoom.titleAr}
              onChange={(e) => setNewRoom((p) => ({ ...p, titleAr: e.target.value }))}
              placeholder="مثال: جلسة محادثة مسائية"
              className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-black dark:text-white">نوع الغرفة</label>
              <select
                value={newRoom.kind}
                onChange={(e) => setNewRoom((p) => ({ ...p, kind: e.target.value as RoomItem['kind'] }))}
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              >
                <option value="study">غرفة دراسة (بومودورو)</option>
                <option value="challenge">غرفة تحدٍّ جماعي</option>
                <option value="group">مجموعة دراسة</option>
                <option value="battle_1v1">معركة 1v1</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-black dark:text-white">المستوى</label>
              <select
                value={newRoom.cefr}
                onChange={(e) => setNewRoom((p) => ({ ...p, cefr: e.target.value }))}
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              >
                {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-black dark:text-white">وصف الغرفة</label>
            <input
              value={newRoom.descriptionAr}
              onChange={(e) => setNewRoom((p) => ({ ...p, descriptionAr: e.target.value }))}
              placeholder="هدف الغرفة أو القواعد..."
              className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
            />
          </div>
          <Button3D type="submit" variant="primary" fullWidth>
            إنشاء والدخول فورًا
          </Button3D>
        </form>
      </Modal>
    </div>
  );
};
