import 'package:flutter/material.dart';
import '../../core/services/ai_service.dart';

class AICodeScreen extends StatefulWidget {
  const AICodeScreen({super.key});

  @override
  State<AICodeScreen> createState() => _AICodeScreenState();
}

class _AICodeScreenState extends State<AICodeScreen> {
  final AIService ai = AIService();

  final TextEditingController controller = TextEditingController();

  String result = "";

  bool loading = false;

  Future<void> generateCode() async {
    if (controller.text.trim().isEmpty) return;

    setState(() {
      loading = true;
    });

    final reply = await ai.sendMessage("""
Generate clean, professional code.

User Request:

${controller.text}

Only return the code with short explanation.
""");

    setState(() {
      loading = false;
      result = reply;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xff0B1020),
      appBar: AppBar(
        backgroundColor: const Color(0xff0B1020),
        title: const Text("AI Code Generator"),
      ),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            TextField(
              controller: controller,
              maxLines: 4,
              style: const TextStyle(color: Colors.white),
              decoration: InputDecoration(
                hintText: "Example: Create Flutter Login Page",
                hintStyle: const TextStyle(color: Colors.white54),
                filled: true,
                fillColor: const Color(0xff161B2F),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(18),
                  borderSide: BorderSide.none,
                ),
              ),
            ),

            const SizedBox(height: 20),

            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: loading ? null : generateCode,
                child: Text(loading ? "Generating..." : "Generate Code"),
              ),
            ),

            const SizedBox(height: 20),

            Expanded(
              child: SingleChildScrollView(
                child: SelectableText(
                  result,
                  style: const TextStyle(
                    color: Colors.white,
                    fontFamily: "monospace",
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
