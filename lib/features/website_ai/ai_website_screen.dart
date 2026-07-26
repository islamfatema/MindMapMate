import 'package:flutter/material.dart';
import '../../core/services/ai_service.dart';

class AIWebsiteScreen extends StatefulWidget {
  const AIWebsiteScreen({super.key});

  @override
  State<AIWebsiteScreen> createState() => _AIWebsiteScreenState();
}

class _AIWebsiteScreenState extends State<AIWebsiteScreen> {
  final AIService ai = AIService();

  final TextEditingController controller = TextEditingController();

  bool loading = false;

  String result = "";

  Future<void> generateWebsite() async {
    if (controller.text.trim().isEmpty) return;

    setState(() {
      loading = true;
    });

    final reply = await ai.sendMessage("""

Create a complete responsive website.

Requirements:

${controller.text}

Generate:

HTML

CSS

JavaScript

Explain shortly.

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
        title: const Text("AI Website Builder"),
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
                hintText: "Example: Restaurant Website",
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
                onPressed: loading ? null : generateWebsite,
                child: Text(loading ? "Generating..." : "Generate Website"),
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
