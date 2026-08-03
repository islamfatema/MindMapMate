import 'package:flutter/material.dart';

class FaruIncomeScreen extends StatelessWidget {
  const FaruIncomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xff0B1020),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: const Text("FaruIncome"),
      ),
      body: const Center(
        child: Text(
          "FaruIncome",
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
