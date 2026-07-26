import 'package:flutter/material.dart';
import '../../core/services/ai_service.dart';

class AIWriterScreen extends StatefulWidget {
  const AIWriterScreen({super.key});

  @override
  State<AIWriterScreen> createState() => _AIWriterScreenState();
}

class _AIWriterScreenState extends State<AIWriterScreen> {
  final AIService ai = AIService();

  final TextEditingController controller = TextEditingController();

  bool loading = false;

  String result = "";

  Future<void> generateWriting() async {
    if (controller.text.trim().isEmpty) return;

    setState(() {
      loading = true;
    });

    final reply = await ai.sendMessage("""

You are an expert writer.

Write professional content.

User Request:

${controller.text}

Generate the best possible content.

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
        title: const Text("AI Writer"),
      ),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            TextField(
              controller: controller,
              maxLines: 5,
              style: const TextStyle(color: Colors.white),
              decoration: InputDecoration(
                hintText: "Example: Write a YouTube Script",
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
                onPressed: loading ? null : generateWriting,
                child: Text(loading ? "Generating..." : "Generate"),
              ),
            ),

            const SizedBox(height: 20),

            Expanded(
              child: Container(
                width: double.infinity,
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: const Color(0xff161B2F),
                  borderRadius: BorderRadius.circular(18),
                ),
                child: SingleChildScrollView(
                  child: SelectableText(
                    result,
                    style: const TextStyle(color: Colors.white, fontSize: 15),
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
