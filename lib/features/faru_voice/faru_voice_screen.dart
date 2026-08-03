import 'package:flutter/material.dart';

class FaruVoiceScreen extends StatelessWidget {
  const FaruVoiceScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xff0B1020),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: const Text("FaruVoice"),
      ),
      body: const Center(
        child: Text(
          "FaruVoice",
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
