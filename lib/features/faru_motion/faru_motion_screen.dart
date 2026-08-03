import 'package:flutter/material.dart';

class FaruMotionScreen extends StatelessWidget {
  const FaruMotionScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xff0B1020),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: const Text("FaruMotion"),
      ),
      body: const Center(
        child: Text(
          "FaruMotion AI Studio",
          style: TextStyle(
            color: Colors.white,
            fontSize: 30,
            fontWeight: FontWeight.bold,
          ),
        ),
      ),
    );
  }
}
