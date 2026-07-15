import 'package:flutter/material.dart';
import 'features/splash/splash_screen.dart';
import 'theme/app_theme.dart';

void main() {
  runApp(const FaruneticApp());
}

class FaruneticApp extends StatelessWidget {
  const FaruneticApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'FARUNETIC',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      home: const SplashScreen(),
    );
  }
}