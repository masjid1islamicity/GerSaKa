import React, { useState, useEffect, useMemo } from "react";
import { FamilyMember } from "../types";
import {
  THOBIB_CILIK_MODULES,
  THOBIB_ANATOMY_POINTS,
  THOBIB_CILIK_QUIZ,
  THOBIB_CLASS_SESSIONS,
  THOBIB_CILIK_MILESTONES,
  ThobibAnatomyPoint,
  ThobibEnrollmentRecord
} from "../utils/thobibCilikData";
import {
  GraduationCap,
  ShieldCheck,
  CheckCircle2,
  Check,
  AlertTriangle,
  BookOpen,
  Compass,
  Award,
  Calendar,
  Sliders,
  UserCheck,
  Clock,
  ChevronRight,
  RotateCcw,
  HeartHandshake,
  Target,
  Printer,
  Copy,
  Activity
} from "lucide-react";
import { fireBadgeCelebrationConfetti, fireGrandCelebration } from "../utils/confetti";
import { playHydrationSoundChime } from "../utils/smartHydration";

interface ThobibCilikProgramProps {
  activeMember: FamilyMember;
  allMembers: FamilyMember[];
  hijriDateText: string;
  initialSubView?: ThobibSubView;
  subViewNavKey?: number;
  onSubViewChange?: (subView: ThobibSubView) => void;
  onShowToast?: (message: string, type: "success" | "info" | "warning") => void;
}

export type ThobibSubView = "kurikulum" | "simulator" | "kuis" | "milestone" | "daftar";

interface ThobibStoredProgress {
  completedModuleIds: string[];
  safetyChecks: Record<string, boolean>;
  quizBestScore: number | null;
  enrollments: ThobibEnrollmentRecord[];
  manualMilestones: Record<string, boolean>;
  milestoneDates: Record<string, string>;
  simulatorSafeTested: boolean;
  certificateClaimedAt: string | null;
  certificateSerialNo: string;
}

const DEFAULT_SAFETY_CHECKS: Record<string, boolean> = {
  ageReady: true,
  mealDone: true,
  noFeverOrAnemia: true,
  parentConsent: true,
  cleanTools: true
};

export const ThobibCilikProgram: React.FC<ThobibCilikProgramProps> = ({
  activeMember,
  allMembers,
  hijriDateText,
  initialSubView,
  subViewNavKey,
  onSubViewChange,
  onShowToast
}) => {
  const storageKey = "gersaka_thobib_cilik_progress_v1";

  const youthMember = useMemo(() => {
    return allMembers.find(m => m.age <= 18) || activeMember;
  }, [allMembers, activeMember]);

  const defaultChildName = youthMember.name;
  const defaultChildAge = youthMember.age <= 18 ? youthMember.age : 12;

  const [subView, setSubView] = useState<ThobibSubView>(initialSubView || "kurikulum");
  const [isFitnessCertModalOpen, setIsFitnessCertModalOpen] = useState(false);

  useEffect(() => {
    if (initialSubView) {
      setSubView(initialSubView);
    }
  }, [initialSubView, subViewNavKey]);

  const [progress, setProgress] = useState<ThobibStoredProgress>(() => {
    const defaultSerial = `TC-FIT-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            completedModuleIds: Array.isArray(parsed.completedModuleIds) ? parsed.completedModuleIds : ["tc-mod-1"],
            safetyChecks: parsed.safetyChecks || DEFAULT_SAFETY_CHECKS,
            quizBestScore: typeof parsed.quizBestScore === "number" ? parsed.quizBestScore : null,
            enrollments: Array.isArray(parsed.enrollments) ? parsed.enrollments : [],
            manualMilestones: parsed.manualMilestones || { "ms-hidrasi-madu": true },
            milestoneDates: parsed.milestoneDates || {},
            simulatorSafeTested: Boolean(parsed.simulatorSafeTested),
            certificateClaimedAt: parsed.certificateClaimedAt || null,
            certificateSerialNo: parsed.certificateSerialNo || defaultSerial
          };
        }
      } catch {
        // fallback to defaults
      }
    }
    return {
      completedModuleIds: ["tc-mod-1"],
      safetyChecks: DEFAULT_SAFETY_CHECKS,
      quizBestScore: null,
      enrollments: [],
      manualMilestones: { "ms-hidrasi-madu": true },
      milestoneDates: {},
      simulatorSafeTested: false,
      certificateClaimedAt: null,
      certificateSerialNo: defaultSerial
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

  // Simulator state
  const [selectedPoint, setSelectedPoint] = useState<ThobibAnatomyPoint>(THOBIB_ANATOMY_POINTS[0]);
  const [pressureKpa, setPressureKpa] = useState<number>(14);
  const [durationMin, setDurationMin] = useState<number>(4);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Enrollment state
  const [childName, setChildName] = useState<string>(defaultChildName);
  const [childAge, setChildAge] = useState<number>(defaultChildAge);
  const [guardianName, setGuardianName] = useState<string>(activeMember.name);
  const [selectedSessionId, setSelectedSessionId] = useState<string>(THOBIB_CLASS_SESSIONS[0].id);
  const [preferredDate, setPreferredDate] = useState<string>(() => {
    const nextSat = new Date();
    const diff = (6 - nextSat.getDay() + 7) % 7 || 7;
    nextSat.setDate(nextSat.getDate() + diff);
    return nextSat.toISOString().slice(0, 10);
  });

  useEffect(() => {
    setGuardianName(activeMember.name);
  }, [activeMember.name]);

  // Computed metrics
  const completedModulesCount = progress.completedModuleIds.length;
  const totalModules = THOBIB_CILIK_MODULES.length;
  const curriculumPct = Math.round((completedModulesCount / totalModules) * 100);

  const passedSafetyCount = Object.values(progress.safetyChecks).filter(Boolean).length;
  const allSafetyPassed = passedSafetyCount === 5;

  const isPressureSafeForPoint =
    selectedPoint.kidSafeMethod === "Edukasi Anatomi Saja"
      ? false
      : pressureKpa <= selectedPoint.maxSafePressureKpa;

  const isDurationSafe = durationMin <= 6;

  const safetyEvaluation = useMemo(() => {
    if (selectedPoint.kidSafeMethod === "Edukasi Anatomi Saja") {
      return {
        label: "KHUSUS EDUKASI ANATOMI",
        detail: "Area leher tidak boleh dipasangi kop oleh Thobib Cilik; cukup pelajari peta anatominya.",
        toneClass: "text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border-amber-300/70 dark:border-amber-800"
      };
    }
    if (!isPressureSafeForPoint || !isDurationSafe) {
      return {
        label: "TEKANAN / DURASI MELEBIHI BATAS ANAK",
        detail: `Turunkan tarikan maksimal ${selectedPoint.maxSafePressureKpa} kPa dan durasi maksimal 6 menit untuk kenyamanan kulit anak.`,
        toneClass: "text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border-rose-300/70 dark:border-rose-800"
      };
    }
    return {
      label: "AMAN UNTUK PRAKTIK BEKAM KERING",
      detail: `Tekanan ${pressureKpa} kPa selama ${durationMin} menit berada dalam koridor lembut dan nyaman bagi anak usia 7–17 tahun.`,
      toneClass: "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300/70 dark:border-emerald-800"
    };
  }, [selectedPoint, isPressureSafeForPoint, isDurationSafe, pressureKpa, durationMin]);

  const toggleModuleComplete = (modId: string, title: string) => {
    setProgress(prev => {
      const exists = prev.completedModuleIds.includes(modId);
      const nextList = exists
        ? prev.completedModuleIds.filter(id => id !== modId)
        : [...prev.completedModuleIds, modId];
      if (!exists) {
        playHydrationSoundChime("optimal");
        if (nextList.length === totalModules) {
          fireBadgeCelebrationConfetti();
        }
        onShowToast?.(`Modul Thobib Cilik "${title}" selesai dipelajari!`, "success");
      }
      return { ...prev, completedModuleIds: nextList };
    });
  };

  const toggleSafetyCheck = (key: string) => {
    setProgress(prev => ({
      ...prev,
      safetyChecks: {
        ...prev.safetyChecks,
        [key]: !prev.safetyChecks[key]
      }
    }));
  };

  const handleSelectQuizOption = (questionId: string, optionIndex: number) => {
    if (quizSubmitted) return;
    setQuizAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  const quizCorrectCount = useMemo(() => {
    return THOBIB_CILIK_QUIZ.reduce((acc, q) => {
      return acc + (quizAnswers[q.id] === q.correctIndex ? 1 : 0);
    }, 0);
  }, [quizAnswers]);

  const handleSubmitQuiz = () => {
    const scorePct = Math.round((quizCorrectCount / THOBIB_CILIK_QUIZ.length) * 100);
    setQuizSubmitted(true);
    setProgress(prev => ({
      ...prev,
      quizBestScore: prev.quizBestScore === null ? scorePct : Math.max(prev.quizBestScore, scorePct)
    }));

    if (scorePct >= 80) {
      playHydrationSoundChime("optimal");
      fireBadgeCelebrationConfetti();
      onShowToast?.(`Luar biasa! Skor Kuis Thobib Cilik Anda ${scorePct}% — Lulus Kader Muda!`, "success");
    } else {
      onShowToast?.(`Skor Kuis Anda ${scorePct}%. Pelajari pembahasan dan coba lagi untuk mencapai 80%!`, "info");
    }
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const handleEnrollSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!childName.trim() || !guardianName.trim()) {
      onShowToast?.("Mohon lengkapi nama peserta anak dan nama orang tua/wali.", "warning");
      return;
    }

    const chosenSession = THOBIB_CLASS_SESSIONS.find(s => s.id === selectedSessionId) || THOBIB_CLASS_SESSIONS[0];
    const newEnrollment: ThobibEnrollmentRecord = {
      id: `TC-${Date.now().toString(36).toUpperCase()}`,
      childName: childName.trim(),
      childAge,
      guardianName: guardianName.trim(),
      sessionTitle: chosenSession.title,
      scheduleDate: preferredDate,
      createdAt: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
    };

    setProgress(prev => ({
      ...prev,
      enrollments: [newEnrollment, ...prev.enrollments]
    }));

    playHydrationSoundChime("optimal");
    fireGrandCelebration();
    onShowToast?.(
      `Barakallah! ${newEnrollment.childName} (${newEnrollment.childAge} thn) resmi terdaftar di Program Thobib Cilik.`,
      "success"
    );
  };

  const certificateUnlocked =
    completedModulesCount >= 3 && (progress.quizBestScore ?? 0) >= 80 && allSafetyPassed;

  // Mark simulator milestone complete when user uses a valid kid-safe configuration
  useEffect(() => {
    if (
      subView === "simulator" &&
      selectedPoint.kidSafeMethod !== "Edukasi Anatomi Saja" &&
      isPressureSafeForPoint &&
      isDurationSafe &&
      !progress.simulatorSafeTested
    ) {
      const todayLabel = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
      setProgress(prev => ({
        ...prev,
        simulatorSafeTested: true,
        milestoneDates: { ...prev.milestoneDates, "ms-simulator-kop": todayLabel }
      }));
    }
  }, [subView, selectedPoint, isPressureSafeForPoint, isDurationSafe, progress.simulatorSafeTested]);

  const exerciseMinutesToday = youthMember.vitals.exerciseMinutes ?? youthMember.vitals.activeMinutes ?? 0;
  const sleepHoursToday = youthMember.vitals.sleepHours ?? 0;

  const evaluatedMilestones = useMemo(() => {
    return THOBIB_CILIK_MILESTONES.map(ms => {
      let autoDone = false;
      if (ms.autoCheckKey === "modules_4") autoDone = completedModulesCount >= 4;
      else if (ms.autoCheckKey === "safety_5") autoDone = allSafetyPassed;
      else if (ms.autoCheckKey === "simulator_tested") autoDone = progress.simulatorSafeTested;
      else if (ms.autoCheckKey === "quiz_80") autoDone = (progress.quizBestScore ?? 0) >= 80;
      else if (ms.autoCheckKey === "enrolled_1") autoDone = progress.enrollments.length > 0;
      else if (ms.autoCheckKey === "wearable_exercise") autoDone = exerciseMinutesToday >= 45;
      else if (ms.autoCheckKey === "wearable_sleep") autoDone = sleepHoursToday >= 7.5;

      const manualDone = Boolean(progress.manualMilestones[ms.id]);
      const isCompleted = autoDone || manualDone;

      return {
        ...ms,
        autoDone,
        manualDone,
        isCompleted,
        completedAtLabel: progress.milestoneDates[ms.id] || (autoDone ? "Terverifikasi Sistem" : "")
      };
    });
  }, [
    completedModulesCount,
    allSafetyPassed,
    progress.simulatorSafeTested,
    progress.quizBestScore,
    progress.enrollments.length,
    progress.manualMilestones,
    progress.milestoneDates,
    exerciseMinutesToday,
    sleepHoursToday
  ]);

  const completedMilestonesCount = evaluatedMilestones.filter(m => m.isCompleted).length;
  const totalMilestones = evaluatedMilestones.length;
  const milestonePct = Math.round((completedMilestonesCount / totalMilestones) * 100);

  const fitnessPredicate = useMemo(() => {
    if (milestonePct >= 75) {
      return {
        tier: "Thobib Cilik Teladan (Emas)",
        shortTier: "Kader Teladan",
        readyForCertificate: true
      };
    }
    if (milestonePct >= 50) {
      return {
        tier: "Kader Mutaqaddim (Perak)",
        shortTier: "Kader Mutaqaddim",
        readyForCertificate: false
      };
    }
    return {
      tier: "Kader Mubtadi' (Pemula)",
      shortTier: "Tahap Mubtadi'",
      readyForCertificate: false
    };
  }, [milestonePct]);

  const toggleManualMilestone = (msId: string, title: string) => {
    const todayLabel = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
    setProgress(prev => {
      const nextVal = !prev.manualMilestones[msId];
      if (nextVal) {
        playHydrationSoundChime("optimal");
        onShowToast?.(`Milestone "${title}" ditandai tercapai!`, "success");
      }
      return {
        ...prev,
        manualMilestones: {
          ...prev.manualMilestones,
          [msId]: nextVal
        },
        milestoneDates: nextVal
          ? { ...prev.milestoneDates, [msId]: todayLabel }
          : prev.milestoneDates
      };
    });
  };

  const handleClaimFitnessCertificate = () => {
    const todayFull = new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
    setProgress(prev => ({
      ...prev,
      certificateClaimedAt: todayFull
    }));
    playHydrationSoundChime("optimal");
    fireGrandCelebration();
    onShowToast?.(`Sertifikat Kebugaran Thobib Cilik atas nama ${childName} resmi disimpan!`, "success");
  };

  const handleCopyCertificateSummary = () => {
    const text =
      `*GerSaKa LimoCity — Sertifikat Kebugaran Thobib (Bekam) Cilik*\n` +
      `No. Registrasi: ${progress.certificateSerialNo}\n` +
      `Peserta: ${childName} (${childAge} tahun)\n` +
      `Pendamping/Wali: ${guardianName}\n` +
      `Predikat: ${fitnessPredicate.tier}\n` +
      `Capaian Milestone: ${completedMilestonesCount}/${totalMilestones} (${milestonePct}%)\n` +
      `Aktivitas Fisik: ${exerciseMinutesToday} menit · Tidur: ${sleepHoursToday} jam\n` +
      `Skor Kuis Kompetensi: ${progress.quizBestScore !== null ? `${progress.quizBestScore}%` : "Dalam Proses"}`;
    navigator.clipboard.writeText(text);
    onShowToast?.("Ringkasan Sertifikat Kebugaran Thobib Cilik disalin ke clipboard!", "success");
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
      {/* Header Zone */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-teal-700 dark:text-teal-400">Program Edukasi & Kaderisasi Keluarga</span>
            <span aria-hidden="true">·</span>
            <span>Thibbun Nabawi Ramah Anak</span>
            <span aria-hidden="true">·</span>
            <span>{hijriDateText}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight text-balance">
            Program Thobib (Bekam) Cilik GerSaKa
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Pembinaan generasi muda sehat berbasis adab Thibbun Nabawi, anatomi titik bekam sunnah, serta praktik aman <strong>bekam kering &amp; kop luncur</strong> tanpa sayatan di bawah pendampingan orang tua dan terapis PBI bersertifikat.
          </p>
        </div>

        {/* Summary KPI Strip (Tabular Numerals) */}
        <div className="grid grid-cols-3 gap-4 sm:gap-6 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 shrink-0">
          <div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Milestone Kebugaran</div>
            <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {completedMilestonesCount}/{totalMilestones} ({milestonePct}%)
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Skor Kuis Terbaik</div>
            <div className="text-lg font-bold font-mono tabular-nums text-teal-600 dark:text-teal-400 mt-0.5">
              {progress.quizBestScore !== null ? `${progress.quizBestScore}%` : "Belum Uji"}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Sertifikat Cilik</div>
            <button
              type="button"
              onClick={() => setIsFitnessCertModalOpen(true)}
              className="text-sm font-semibold text-slate-900 dark:text-white mt-1 flex items-center gap-1 hover:text-teal-600 dark:hover:text-teal-400 transition-colors cursor-pointer"
            >
              <Award className={`w-4 h-4 shrink-0 ${fitnessPredicate.readyForCertificate || certificateUnlocked ? "text-amber-500" : "text-slate-400"}`} />
              <span className="whitespace-nowrap underline decoration-dotted">
                {fitnessPredicate.readyForCertificate || certificateUnlocked ? "Siap Cetak" : "Pratinjau"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Segmented Navigation Controls */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
        {[
          { id: "kurikulum" as ThobibSubView, label: "Kurikulum & Modul", icon: BookOpen },
          { id: "simulator" as ThobibSubView, label: "Simulator Titik & Tekanan", icon: Compass },
          { id: "kuis" as ThobibSubView, label: "Kuis Sertifikasi", icon: GraduationCap },
          { id: "milestone" as ThobibSubView, label: "Milestone & Sertifikat", icon: Target },
          { id: "daftar" as ThobibSubView, label: "Daftar Kelas & Jadwal", icon: Calendar }
        ].map(tab => {
          const IconComp = tab.icon;
          const isActive = subView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSubView(tab.id);
                onSubViewChange?.(tab.id);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? "bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <IconComp className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* VIEW 1: KURIKULUM & SKRINING KESELAMATAN */}
      {subView === "kurikulum" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 Cols: 4 Curriculum Modules */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Silabus Pembelajaran Thobib (Bekam) Cilik
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {completedModulesCount} dari {totalModules} modul tuntas
              </span>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              {THOBIB_CILIK_MODULES.map(mod => {
                const isDone = progress.completedModuleIds.includes(mod.id);
                return (
                  <div
                    key={mod.id}
                    className="p-5 bg-white dark:bg-slate-900 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                            {mod.orderLabel}.
                          </span>
                          <span>{mod.level}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{mod.durationMinutes} menit</span>
                        </div>
                        <h4 className="text-base font-bold text-slate-900 dark:text-white">
                          {mod.title}
                        </h4>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleModuleComplete(mod.id, mod.title)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isDone
                            ? "bg-emerald-600 text-white hover:bg-emerald-700"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-teal-950/50"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isDone ? "Sudah Dipelajari" : "Tandai Selesai"}</span>
                      </button>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {mod.summary}
                    </p>

                    <p className="text-xs italic text-slate-600 dark:text-slate-400 py-2 px-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg">
                      {mod.hadithOrAdab}
                    </p>

                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {mod.keyLessons.map((lesson, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                          <span>{lesson}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-2 text-xs text-slate-600 dark:text-slate-400">
                      <strong className="text-slate-800 dark:text-slate-200">Latihan Rumah:</strong> {mod.practicalTask}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 5 Cols: Skrining Keselamatan Pra-Sesi & Pedoman Etika */}
          <div className="lg:col-span-5 space-y-5">
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-400">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Skrining Keselamatan Pra-Praktik Anak</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Pastikan seluruh kriteria berikut terpenuhi sebelum anak melakukan praktik bekam kering/kop luncur ringan:
                </p>
              </div>

              <div className="space-y-2">
                {[
                  {
                    key: "ageReady",
                    title: "Usia peserta 7–17 tahun dalam keadaan sadar & siap",
                    detail: "Tidak dipaksa bila anak masih takut atau menangis."
                  },
                  {
                    key: "mealDone",
                    title: "Sudah makan bergizi 1–2 jam sebelumnya",
                    detail: "Mencegah rasa pusing atau hipoglikemia ringan."
                  },
                  {
                    key: "noFeverOrAnemia",
                    title: "Tidak sedang demam tinggi, anemia, atau luka kulit",
                    detail: "Tanda vital anak normal dan suhu tubuh stabil."
                  },
                  {
                    key: "parentConsent",
                    title: "Pendampingan langsung orang tua atau terapis PBI",
                    detail: "Pengawasan aktif selama proses pemasangan & pelepasan kop."
                  },
                  {
                    key: "cleanTools",
                    title: "Alat kop kering & tangan sudah disterilkan",
                    detail: "Cuci tangan sabun + lap alkohol medis sebelum digunakan."
                  }
                ].map(item => {
                  const checked = Boolean(progress.safetyChecks[item.key]);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => toggleSafetyCheck(item.key)}
                      className="w-full text-left p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-teal-400 transition-colors flex items-start gap-3 cursor-pointer"
                    >
                      <div
                        className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                          checked
                            ? "bg-teal-600 text-white"
                            : "border-2 border-slate-300 dark:border-slate-600"
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-900 dark:text-white">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {item.detail}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div
                className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                  allSafetyPassed
                    ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"
                    : "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200"
                }`}
              >
                {allSafetyPassed ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                )}
                <div>
                  <div className="font-bold">
                    {allSafetyPassed
                      ? "SIAP PRAKTIK EDUKASI (5/5 Kriteria Terpenuhi)"
                      : `TUNDA PRAKTIK (${passedSafetyCount}/5 Kriteria Terpenuhi)`}
                  </div>
                  <p className="mt-0.5 text-[11px]">
                    {allSafetyPassed
                      ? "Lanjutkan ke Simulator Titik & Tekanan untuk memilih area aman bekam kering."
                      : "Lengkapi seluruh poin keselamatan sebelum menyentuh alat kop."}
                  </p>
                </div>
              </div>
            </div>

            {/* Pemisahan Tegas Bekam Kering Anak vs Bekam Basah */}
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <HeartHandshake className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>Batas Medis: Bekam Kering vs Bekam Basah</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Dalam program Thobib Cilik GerSaKa, peserta anak dan remaja <strong>hanya melakukan bekam kering (tanpa sayatan)</strong> serta kop luncur minyak zaitun. Tindakan sayatan/penusukan darah kotor hanya boleh dilakukan oleh terapis PBI atau dokter berlisensi pada kondisi medis yang memenuhi syarat.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubView("simulator");
                  onSubViewChange?.("simulator");
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
              >
                <span>Buka Simulator Titik &amp; Tekanan Aman</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: SIMULATOR TITIK AMAN & TEKANAN KOP (TWO-ZONE EDUCATIONAL SANDBOX) */}
      {subView === "simulator" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Stage: Interactive SVG Dorsal Anatomy Map */}
          <div className="lg:col-span-6 p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Peta Titik Punggung Thobib Cilik
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Klik titik pada diagram punggung atau daftar di bawah untuk memeriksa panduan aman.
                </p>
              </div>
            </div>

            <div className="flex justify-center py-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
              <svg
                viewBox="0 0 280 270"
                className="w-full max-w-[280px] h-auto"
                role="img"
                aria-label="Diagram punggung titik aman bekam kering anak"
              >
                {/* Head & Neck silhouette */}
                <circle
                  cx="140"
                  cy="32"
                  r="20"
                  className="fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-600"
                  strokeWidth="1.5"
                />
                {/* Neck */}
                <rect
                  x="126"
                  y="48"
                  width="28"
                  height="18"
                  rx="6"
                  className="fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-600"
                  strokeWidth="1.5"
                />
                {/* Dorsal Torso outline */}
                <path
                  d="M 76 78 Q 140 60 204 78 L 214 148 Q 204 198 188 242 L 92 242 Q 76 198 66 148 Z"
                  className="fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-600"
                  strokeWidth="1.5"
                />
                {/* Spine centerline guide */}
                <line
                  x1="140"
                  y1="64"
                  x2="140"
                  y2="236"
                  className="stroke-slate-300 dark:stroke-slate-600"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                {/* Shoulder blades subtle guide */}
                <ellipse
                  cx="104"
                  cy="122"
                  rx="20"
                  ry="28"
                  className="fill-none stroke-slate-200 dark:stroke-slate-700"
                  strokeWidth="1.2"
                />
                <ellipse
                  cx="176"
                  cy="122"
                  rx="20"
                  ry="28"
                  className="fill-none stroke-slate-200 dark:stroke-slate-700"
                  strokeWidth="1.2"
                />

                {/* Interactive Cupping Points */}
                {THOBIB_ANATOMY_POINTS.map(point => {
                  const isSelected = selectedPoint.id === point.id;
                  const isEduOnly = point.kidSafeMethod === "Edukasi Anatomi Saja";
                  return (
                    <g
                      key={point.id}
                      className="cursor-pointer"
                      onClick={() => {
                        setSelectedPoint(point);
                        if (point.kidSafeMethod !== "Edukasi Anatomi Saja") {
                          setPressureKpa(Math.min(pressureKpa, point.maxSafePressureKpa));
                        }
                      }}
                    >
                      <circle
                        cx={point.svgX}
                        cy={point.svgY}
                        r={isSelected ? 17 : 12}
                        className={
                          isEduOnly
                            ? "fill-amber-500/20 stroke-amber-500"
                            : isSelected
                            ? "fill-teal-500/25 stroke-teal-600 dark:stroke-teal-400"
                            : "fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400"
                        }
                        strokeWidth={isSelected ? 2.5 : 1.5}
                      />
                      <circle
                        cx={point.svgX}
                        cy={point.svgY}
                        r={5}
                        className={
                          isEduOnly
                            ? "fill-amber-500"
                            : isSelected
                            ? "fill-teal-600 dark:fill-teal-400"
                            : "fill-emerald-600 dark:fill-emerald-400"
                        }
                      />
                      <text
                        x={point.svgX}
                        y={point.svgY - 17}
                        textAnchor="middle"
                        className="fill-slate-700 dark:fill-slate-200 text-[9px] font-bold"
                      >
                        {point.code}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Point Selector Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {THOBIB_ANATOMY_POINTS.map(point => {
                const isSelected = selectedPoint.id === point.id;
                return (
                  <button
                    key={point.id}
                    type="button"
                    onClick={() => {
                      setSelectedPoint(point);
                      if (point.kidSafeMethod !== "Edukasi Anatomi Saja") {
                        setPressureKpa(Math.min(pressureKpa, point.maxSafePressureKpa));
                      }
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-teal-50 dark:bg-teal-950/50 border-teal-500 text-slate-900 dark:text-white"
                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-teal-400"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="truncate">{point.nameLatin}</span>
                      <span className="text-[10px] font-mono text-teal-700 dark:text-teal-400 shrink-0">
                        {point.code}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {point.kidSafeMethod}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Deck: Pressure & Duration Sliders + Point Guidance */}
          <div className="lg:col-span-6 space-y-5">
            {/* Selected Point Card */}
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedPoint.code} · {selectedPoint.kidSafeMethod}
                  </div>
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    {selectedPoint.nameLatin} ({selectedPoint.nameArabic})
                  </h4>
                </div>
                <span className="text-xs font-mono font-semibold text-teal-700 dark:text-teal-300 shrink-0">
                  {selectedPoint.recommendedDurationMin}
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300">
                <strong>Lokasi:</strong> {selectedPoint.zoneLabel}
              </p>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Manfaat Edukasi &amp; Relaksasi Usia Muda:
                </div>
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  {selectedPoint.indicationsForYouth.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-700 dark:text-slate-300">
                <strong>Aturan Keamanan:</strong> {selectedPoint.safetyRule}
              </div>
            </div>

            {/* Interactive Pressure & Duration Simulator */}
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Sliders className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>Simulasi Tekanan Vakum &amp; Durasi Kop Kering</span>
              </div>

              {/* Pressure Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="thobib-pressure-slider" className="font-semibold text-slate-700 dark:text-slate-200">
                    Tekanan Hisap Kop Kering:
                  </label>
                  <span className="font-mono font-bold tabular-nums text-teal-700 dark:text-teal-300">
                    {pressureKpa} kPa (Batas aman titik ini: {selectedPoint.maxSafePressureKpa} kPa)
                  </span>
                </div>
                <input
                  id="thobib-pressure-slider"
                  type="range"
                  min={8}
                  max={35}
                  step={1}
                  value={pressureKpa}
                  onChange={e => setPressureKpa(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>8 kPa (Sangat Lembut)</span>
                  <span>20 kPa (Maks Anak)</span>
                  <span>35 kPa (Dewasa)</span>
                </div>
              </div>

              {/* Duration Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="thobib-duration-slider" className="font-semibold text-slate-700 dark:text-slate-200">
                    Durasi Pemasangan Kop:
                  </label>
                  <span className="font-mono font-bold tabular-nums text-teal-700 dark:text-teal-300">
                    {durationMin} menit (Rekomendasi anak: 3–6 menit)
                  </span>
                </div>
                <input
                  id="thobib-duration-slider"
                  type="range"
                  min={2}
                  max={12}
                  step={1}
                  value={durationMin}
                  onChange={e => setDurationMin(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>2 menit</span>
                  <span>6 menit (Batas Anak)</span>
                  <span>12 menit (Dewasa)</span>
                </div>
              </div>

              {/* Live Dual-Coded Safety Readout */}
              <div className={`p-3.5 rounded-xl border text-xs space-y-1 ${safetyEvaluation.toneClass}`}>
                <div className="font-bold flex items-center gap-1.5">
                  {selectedPoint.kidSafeMethod === "Edukasi Anatomi Saja" || !isPressureSafeForPoint || !isDurationSafe ? (
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  )}
                  <span>{safetyEvaluation.label}</span>
                </div>
                <p className="text-[11px] leading-relaxed">{safetyEvaluation.detail}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: KUIS SERTIFIKASI THOBIB CILIK */}
      {subView === "kuis" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Uji Kompetensi Keselamatan Thobib Cilik
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Jawab seluruh {THOBIB_CILIK_QUIZ.length} pertanyaan dengan nilai minimal 80% untuk membuka status Kader Muda GerSaKa.
              </p>
            </div>
            {quizSubmitted && (
              <button
                type="button"
                onClick={handleResetQuiz}
                className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Ulangi Kuis</span>
              </button>
            )}
          </div>

          <div className="space-y-4">
            {THOBIB_CILIK_QUIZ.map((q, qIdx) => {
              const selectedOpt = quizAnswers[q.id];
              return (
                <div
                  key={q.id}
                  className="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-3"
                >
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {qIdx + 1}. {q.question}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIdx) => {
                      const isChosen = selectedOpt === optIdx;
                      const isCorrect = q.correctIndex === optIdx;
                      let optionStyle =
                        "bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-teal-400";
                      if (quizSubmitted) {
                        if (isCorrect) {
                          optionStyle =
                            "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-semibold";
                        } else if (isChosen && !isCorrect) {
                          optionStyle =
                            "bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-800 dark:text-rose-200";
                        }
                      } else if (isChosen) {
                        optionStyle =
                          "bg-teal-50 dark:bg-teal-950/50 border-teal-500 text-teal-800 dark:text-teal-200 font-semibold";
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => handleSelectQuizOption(q.id, optIdx)}
                          className={`p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer ${optionStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {quizSubmitted && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-700 dark:text-slate-300">
                      <strong>Pembahasan:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            {!quizSubmitted ? (
              <button
                type="button"
                disabled={Object.keys(quizAnswers).length < THOBIB_CILIK_QUIZ.length}
                onClick={handleSubmitQuiz}
                className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Periksa Jawaban Kuis ({Object.keys(quizAnswers).length}/{THOBIB_CILIK_QUIZ.length})
              </button>
            ) : (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4 w-full">
                <div className="space-y-0.5">
                  <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                    Hasil Evaluasi: {quizCorrectCount}/{THOBIB_CILIK_QUIZ.length} Benar ({Math.round((quizCorrectCount / THOBIB_CILIK_QUIZ.length) * 100)}%)
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    {certificateUnlocked
                      ? "Selamat! Seluruh syarat Modul, Skrining Keselamatan, dan Kuis telah terpenuhi."
                      : "Selesaikan minimal 3 modul, seluruh skrining keselamatan, dan raih skor minimal 80%."}
                  </div>
                </div>
                {certificateUnlocked && (
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 shrink-0">
                    <Award className="w-5 h-5" />
                    <span>Kader Terverifikasi</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 4: PENDAFTARAN KELAS PEMBINAAN & JADWAL */}
      {subView === "daftar" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 Cols: Available Classes & Registration Form */}
          <form onSubmit={handleEnrollSubmit} className="lg:col-span-7 space-y-5">
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Pilih Program Pembinaan Thobib Cilik
              </h3>
              <div className="space-y-2.5">
                {THOBIB_CLASS_SESSIONS.map(session => {
                  const isSelected = selectedSessionId === session.id;
                  return (
                    <button
                      key={session.id}
                      type="button"
                      onClick={() => setSelectedSessionId(session.id)}
                      className={`w-full p-4 rounded-2xl border text-left transition-colors cursor-pointer space-y-1.5 ${
                        isSelected
                          ? "bg-teal-50 dark:bg-teal-950/40 border-teal-500"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-teal-400"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {session.title}
                        </span>
                        <span className="text-xs font-mono font-semibold text-teal-700 dark:text-teal-400 shrink-0 tabular-nums">
                          Sisa {session.remainingQuota} kursi
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{session.scheduleLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{session.ageGroup}</span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {session.focus} — Pembina: {session.mentor}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Formulir Pendaftaran Peserta Anak / Remaja
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="tc-child-name" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Nama Anak / Remaja
                  </label>
                  <input
                    id="tc-child-name"
                    type="text"
                    value={childName}
                    onChange={e => setChildName(e.target.value)}
                    placeholder="Contoh: Nadia Anindita"
                    className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="tc-child-age" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Usia Peserta (7–17 tahun)
                  </label>
                  <input
                    id="tc-child-age"
                    type="number"
                    min={7}
                    max={17}
                    value={childAge}
                    onChange={e => setChildAge(Math.max(7, Math.min(17, Number(e.target.value) || 7)))}
                    className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono tabular-nums text-slate-900 dark:text-white"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="tc-guardian-name" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Nama Orang Tua / Wali Pendamping
                  </label>
                  <input
                    id="tc-guardian-name"
                    type="text"
                    value={guardianName}
                    onChange={e => setGuardianName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="tc-date" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Tanggal Sesi Kehadiran
                  </label>
                  <input
                    id="tc-date"
                    type="date"
                    value={preferredDate}
                    onChange={e => setPreferredDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                <span>Daftarkan Peserta Thobib Cilik</span>
              </button>
            </div>
          </form>

          {/* Right 5 Cols: Enrollment History */}
          <div className="lg:col-span-5 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Riwayat Pendaftaran Keluarga
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {progress.enrollments.length} terdaftar
              </span>
            </div>

            {progress.enrollments.length === 0 ? (
              <div className="p-6 text-center rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500 dark:text-slate-400 space-y-1.5">
                <Clock className="w-5 h-5 mx-auto text-slate-400" />
                <p>Belum ada jadwal kelas Thobib Cilik yang didaftarkan.</p>
                <p>Pilih kelas di samping untuk mendaftarkan anggota keluarga muda.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {progress.enrollments.map(item => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                      <span>{item.childName} ({item.childAge} thn)</span>
                      <span className="font-mono text-teal-700 dark:text-teal-400">{item.id}</span>
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">{item.sessionTitle}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <span>Tanggal: {item.scheduleDate}</span>
                      <span aria-hidden="true">·</span>
                      <span>Wali: {item.guardianName}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 5: PELACAKAN MILESTONE & SERTIFIKAT KEBUGARAN THOBIB CILIK */}
      {subView === "milestone" && (
        <div className="space-y-6">
          {/* Top Overview & Fitness Certificate Readiness Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2.5 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-teal-700 dark:text-teal-400">
                  Pelacakan Milestone &amp; Kebugaran Anak
                </span>
                <span aria-hidden="true">·</span>
                <span>Peserta: {childName} ({childAge} thn)</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{fitnessPredicate.tier}</span>
              </div>

              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Progres Sertifikasi Kebugaran Thobib Cilik
                </h3>
                <span className="text-base font-bold font-mono tabular-nums text-teal-700 dark:text-teal-300">
                  {completedMilestonesCount}/{totalMilestones} ({milestonePct}%)
                </span>
              </div>

              <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-teal-600 to-emerald-500 transition-all duration-500 rounded-full"
                  style={{ width: `${milestonePct}%` }}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Olahraga Aktif</div>
                  <div className="font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                    {exerciseMinutesToday} menit
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Tidur Sirkadian</div>
                  <div className="font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                    {sleepHoursToday} jam
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Modul Kurikulum</div>
                  <div className="font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                    {completedModulesCount}/{totalModules} ({curriculumPct}%)
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Status Sertifikat</div>
                  <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                    {progress.certificateClaimedAt
                      ? `Diklaim (${progress.certificateClaimedAt})`
                      : fitnessPredicate.readyForCertificate
                      ? "Siap Terbit"
                      : "Target ≥ 75%"}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 shrink-0 lg:w-64">
              <button
                type="button"
                onClick={() => setIsFitnessCertModalOpen(true)}
                className="w-full px-4 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
              >
                <Award className="w-4 h-4" />
                <span>Buka Sertifikat Kebugaran</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="ms-cert-name" className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 block mb-0.5">
                    Nama di Sertifikat
                  </label>
                  <input
                    id="ms-cert-name"
                    type="text"
                    value={childName}
                    onChange={e => setChildName(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor="ms-cert-age" className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 block mb-0.5">
                    Usia (thn)
                  </label>
                  <input
                    id="ms-cert-age"
                    type="number"
                    min={7}
                    max={17}
                    value={childAge}
                    onChange={e => setChildAge(Math.max(7, Math.min(17, Number(e.target.value) || 7)))}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono tabular-nums text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3-Stage Milestone List */}
          <div className="space-y-5">
            {([1, 2, 3] as const).map(stageNum => {
              const stageItems = evaluatedMilestones.filter(m => m.stage === stageNum);
              const stageDoneCount = stageItems.filter(m => m.isCompleted).length;
              const stageTitle = stageItems[0]?.stageTitle || `Tahap ${stageNum}`;
              return (
                <div key={stageNum} className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {stageTitle}
                    </h4>
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {stageDoneCount}/{stageItems.length} selesai
                    </span>
                  </div>

                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                    {stageItems.map(ms => (
                      <div
                        key={ms.id}
                        className="p-4 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="font-semibold text-teal-700 dark:text-teal-400">
                              {ms.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">Target: {ms.targetMetricLabel}</span>
                            {ms.completedAtLabel && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                                  {ms.completedAtLabel}
                                </span>
                              </>
                            )}
                          </div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white">
                            {ms.title}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            {ms.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                          {ms.autoDone ? (
                            <span className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Tercapai Otomatis</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => toggleManualMilestone(ms.id, ms.title)}
                              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                                ms.isCompleted
                                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-teal-950/50"
                              }`}
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{ms.isCompleted ? "Tercapai" : "Verifikasi Selesai"}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL: SERTIFIKAT KEBUGARAN & KADER THOBIB (BEKAM) CILIK */}
      {isFitnessCertModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full border-2 border-amber-400/70 shadow-2xl overflow-y-auto max-h-[92vh] p-6 sm:p-8 space-y-5 relative">
            {/* Top Utility Controls */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                No. Reg: {progress.certificateSerialNo}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyCertificateSummary}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsFitnessCertModalOpen(false)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-xs font-bold cursor-pointer"
                  aria-label="Tutup sertifikat"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Certificate Header */}
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-teal-600 via-emerald-500 to-amber-400 text-white flex items-center justify-center mx-auto shadow-md">
                <Award className="w-8 h-8" />
              </div>

              <div className="font-arabic text-lg text-teal-700 dark:text-teal-400 font-bold">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400">
                GerSaKa LimoCity Therapy · Program Kaderisasi Thibbun Nabawi
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight uppercase text-balance">
                Sertifikat Kebugaran &amp; Kader Thobib (Bekam) Cilik
              </h3>
            </div>

            {/* Recipient Box */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-amber-300/80 dark:border-amber-700/60 text-center space-y-1.5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Diberikan kepada kader muda:</p>
              <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {childName}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                Usia {childAge} Tahun · Wali Pendamping: {guardianName}
              </div>
              <div className="text-xs font-bold text-teal-700 dark:text-teal-300 pt-1 font-mono tabular-nums">
                Predikat: {fitnessPredicate.tier} · Milestone {completedMilestonesCount}/{totalMilestones} ({milestonePct}%)
              </div>
            </div>

            {/* Fitness & Competency Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1">
                  <Activity className="w-3 h-3 text-emerald-600" />
                  <span>Olahraga Aktif</span>
                </div>
                <div className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                  {exerciseMinutesToday} mnt/hr
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Tidur Sirkadian</div>
                <div className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                  {sleepHoursToday} jam
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Modul Kurikulum</div>
                <div className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                  {completedModulesCount}/{totalModules} Tuntas
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Evaluasi Kuis</div>
                <div className="text-sm font-bold font-mono tabular-nums text-teal-700 dark:text-teal-300 mt-1">
                  {progress.quizBestScore !== null ? `${progress.quizBestScore}%` : "Belum Uji"}
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 text-center leading-relaxed">
              Telah menempuh pembinaan adab Thibbun Nabawi, pemahaman peta titik bekam aman ramah anak (bekam kering &amp; kop luncur), sterilisasi higienis, serta konsisten menjaga kebugaran fisik harian keluarga.
            </p>

            {/* Signatures */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-center text-xs">
              <div className="space-y-1">
                <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase">Pembina Thobib Cilik PBI</p>
                <div className="font-bold text-slate-900 dark:text-white text-sm pt-2">
                  Ust. Ahmad Subhan, PBI
                </div>
                <p className="text-[10px] text-slate-500">Instruktur Bekam Ramah Anak</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase">Ketua Komite Medis GerSaKa</p>
                <div className="font-bold text-slate-900 dark:text-white text-sm pt-2">
                  dr. Muhammad Razi, Sp.Ak
                </div>
                <p className="text-[10px] text-slate-500">Klinik LimoCity Therapy · {hijriDateText}</p>
              </div>
            </div>

            {/* Footer Action Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {progress.certificateClaimedAt
                  ? `Tersimpan resmi pada ${progress.certificateClaimedAt}`
                  : fitnessPredicate.readyForCertificate
                  ? "Status: Memenuhi syarat klaim sertifikat resmi"
                  : "Status: Pratinjau progres (capai 75% milestone untuk status Teladan)"}
              </span>
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => setIsFitnessCertModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={handleClaimFitnessCertificate}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-sm transition-colors cursor-pointer"
                >
                  {progress.certificateClaimedAt ? "Perbarui & Simpan Sertifikat" : "Klaim & Simpan Sertifikat"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
