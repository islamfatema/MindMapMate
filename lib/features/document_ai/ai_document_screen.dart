import 'package:flutter/material.dart';
import '../../core/services/ai_service.dart';

class AIDocumentScreen extends StatefulWidget {
  const AIDocumentScreen({super.key});

  @override
  State<AIDocumentScreen> createState() => _AIDocumentScreenState();
}

class _AIDocumentScreenState extends State<AIDocumentScreen> {
  final AIService ai = AIService();

  final TextEditingController controller = TextEditingController();

  bool loading = false;

  String result = "";

  Future<void> generateDocument() async {
    if (controller.text.trim().isEmpty) return;

    setState(() {
      loading = true;
    });

    final reply = await ai.sendMessage("""

Write a professional document.

User Request:

${controller.text}

The document should be well structured with headings,
bullet points if necessary and a professional writing style.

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
        title: const Text("AI Document Writer"),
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
                hintText: "Example: Write a Business Proposal",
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
                onPressed: loading ? null : generateDocument,
                child: Text(loading ? "Generating..." : "Generate Document"),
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
