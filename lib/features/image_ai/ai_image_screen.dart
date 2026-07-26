import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'dart:io';

class AIImageScreen extends StatefulWidget {
  const AIImageScreen({super.key});

  @override
  State<AIImageScreen> createState() => _AIImageScreenState();
}

class _AIImageScreenState extends State<AIImageScreen> {
  final TextEditingController promptController = TextEditingController();

  File? selectedImage;

  bool generating = false;

  Future<void> pickImage() async {
    final picker = ImagePicker();

    final file = await picker.pickImage(source: ImageSource.gallery);

    if (file == null) return;

    setState(() {
      selectedImage = File(file.path);
    });
  }

  Future<void> generateImage() async {
    if (promptController.text.trim().isEmpty) return;

    setState(() {
      generating = true;
    });

    await Future.delayed(const Duration(seconds: 2));

    if (!mounted) return;

    setState(() {
      generating = false;
    });

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text(
          "AI Image Generator Connected Successfully (Next Step: API)",
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xff0B1020),
      appBar: AppBar(
        backgroundColor: const Color(0xff0B1020),
        title: const Text("AI Image Generator"),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            GestureDetector(
              onTap: pickImage,
              child: Container(
                height: 260,
                width: double.infinity,
                decoration: BoxDecoration(
                  color: const Color(0xff161B2F),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: selectedImage == null
                    ? const Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(Icons.image, color: Colors.white54, size: 70),
                          SizedBox(height: 15),
                          Text(
                            "Select Image",
                            style: TextStyle(color: Colors.white),
                          ),
                        ],
                      )
                    : ClipRRect(
                        borderRadius: BorderRadius.circular(20),
                        child: Image.file(selectedImage!, fit: BoxFit.cover),
                      ),
              ),
            ),

            const SizedBox(height: 20),

            TextField(
              controller: promptController,
              style: const TextStyle(color: Colors.white),
              maxLines: 4,
              decoration: InputDecoration(
                hintText: "Describe your image...",
                hintStyle: const TextStyle(color: Colors.white54),
                filled: true,
                fillColor: const Color(0xff161B2F),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(18),
                  borderSide: BorderSide.none,
                ),
              ),
            ),

            const SizedBox(height: 25),

            SizedBox(
              width: double.infinity,
              height: 55,
              child: ElevatedButton.icon(
                onPressed: generating ? null : generateImage,
                icon: const Icon(Icons.auto_awesome),
                label: Text(generating ? "Generating..." : "Generate Image"),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
