import 'package:flutter/material.dart';
import 'features/splash/splash_screen.dart';

void main() {
  runApp(const FaruneticApp());
}

class FaruneticApp extends StatelessWidget {
  const FaruneticApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'FARUNETIC',
      home: const SplashScreen(),
    );
  }
}