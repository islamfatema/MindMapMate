import 'package:flutter/material.dart';

class FaruForgeScreen extends StatelessWidget {
  const FaruForgeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xff0B1020),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: const Text("FaruForge"),
      ),
      body: const Center(
        child: Text(
          "FaruForge AI",
          style: TextStyle(
            color: Colors.white,
            fontSize: 28,
            fontWeight: FontWeight.bold,
          ),
        ),
      ),
    );
  }
}
