import 'package:farunetic/features/faru_motion/faru_motion_screen.dart';
import 'package:farunetic/features/faru_pixel/faru_pixel_screen.dart';
import 'package:flutter/material.dart';
import '../../astra/astra_chat_screen.dart';
import '../../faru_forge/faru_forge_screen.dart';
import '../../faru_web/faru_web_screen.dart';
import '../../faru_writer/faru_writer_screen.dart';
import '../../faru_music/faru_music_screen.dart';
import '../../faru_voice/faru_voice_screen.dart';
import '../../faru_growth/faru_growth_screen.dart';
import '../../faru_income/faru_income_screen.dart';

class DashboardService {
  final String title;
  final String subtitle;
  final IconData icon;
  final Color color;
  final Widget screen;

  const DashboardService({
    required this.title,
    required this.subtitle,
    required this.icon,
    required this.color,
    required this.screen,
  });
}

final List<DashboardService> dashboardServices = [
  // ASTRA
  DashboardService(
    title: "ASTRA",
    subtitle: "AI Operating System",
    icon: Icons.smart_toy_rounded,
    color: const Color(0xff7C3AED),
    screen: const AstraChatScreen(),
  ),

  // IMAGE
  DashboardService(
    title: "FaruPixel",
    subtitle: "Image Generation",
    icon: Icons.image_rounded,
    color: const Color(0xffEC4899),
    screen: const FaruPixelScreen(),
  ),

  // VIDEO
  DashboardService(
    title: "FaruMotion",
    subtitle: "Video Generation",
    icon: Icons.movie_creation_rounded,
    color: const Color(0xff2563EB),
    screen: const FaruMotionScreen(),
  ),

  // CODE
  DashboardService(
    title: "FaruForge",
    subtitle: "Code & Apps",
    icon: Icons.code_rounded,
    color: const Color(0xff059669),
    screen: const FaruForgeScreen(),
  ),

  // WEBSITE
  DashboardService(
    title: "FaruWeb",
    subtitle: "Website Builder",
    icon: Icons.language_rounded,
    color: const Color(0xff0EA5E9),
    screen: const FaruWebScreen(),
  ),

  // WRITER
  DashboardService(
    title: "FaruWriter",
    subtitle: "Documents & Writing",
    icon: Icons.edit_document,
    color: const Color(0xff06B6D4),
    screen: const FaruWriterScreen(),
  ),

  // MUSIC
  DashboardService(
    title: "FaruMusic",
    subtitle: "Music AI",
    icon: Icons.music_note_rounded,
    color: const Color(0xffF59E0B),
    screen: const FaruMusicScreen(),
  ),

  // VOICE
  DashboardService(
    title: "FaruVoice",
    subtitle: "Voice AI",
    icon: Icons.mic_rounded,
    color: const Color(0xff10B981),
    screen: const FaruVoiceScreen(),
  ),

  // GROWTH
  DashboardService(
    title: "FaruGrowth",
    subtitle: "Marketing AI",
    icon: Icons.trending_up_rounded,
    color: const Color(0xffEF4444),
    screen: const FaruGrowthScreen(),
  ),

  // INCOME
  DashboardService(
    title: "FaruIncome",
    subtitle: "Business AI",
    icon: Icons.account_balance_wallet_rounded,
    color: const Color(0xff16A34A),
    screen: const FaruIncomeScreen(),
  ),
];
