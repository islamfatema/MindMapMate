import 'package:flutter/material.dart';

class FaruWriterScreen extends StatelessWidget {
  const FaruWriterScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xff0B1020),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: const Text("FaruWriter"),
      ),
      body: const Center(
        child: Text(
          "FaruWriter",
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
