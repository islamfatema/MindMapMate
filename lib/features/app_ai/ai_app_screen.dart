import 'package:flutter/material.dart';
import '../../core/services/ai_service.dart';

class AIAppScreen extends StatefulWidget {
  const AIAppScreen({super.key});

  @override
  State<AIAppScreen> createState() => _AIAppScreenState();
}

class _AIAppScreenState extends State<AIAppScreen> {
  final AIService ai = AIService();

  final TextEditingController controller = TextEditingController();

  bool loading = false;

  String result = "";

  Future<void> generateApp() async {
    if (controller.text.trim().isEmpty) return;

    setState(() {
      loading = true;
    });

    final reply = await ai.sendMessage("""

You are a senior Flutter developer.

Create a complete Flutter app.

User Request:

${controller.text}

Include:

• Folder Structure
• pubspec.yaml packages
• Screens
• Widgets
• Clean Architecture
• Sample Code
• Explanation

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
        title: const Text("AI App Builder"),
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
                hintText: "Example: Food Delivery App",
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
                onPressed: loading ? null : generateApp,
                child: Text(loading ? "Generating..." : "Generate Flutter App"),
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
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 15,
                      fontFamily: "monospace",
                    ),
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
