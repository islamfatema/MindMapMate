import 'dart:io';
import 'package:farunetic/core/services/image_ai_service.dart';
import 'package:image_picker/image_picker.dart';
import 'package:flutter/material.dart';
import 'dart:convert';
import 'dart:typed_data';

class FaruPixelScreen extends StatefulWidget {
  const FaruPixelScreen({super.key});

  @override
  State<FaruPixelScreen> createState() => _FaruPixelScreenState();
}

class _FaruPixelScreenState extends State<FaruPixelScreen> {
  final TextEditingController _promptController = TextEditingController();
  final ImageAIService _aiService = ImageAIService();

  bool _loading = false;
  final ImagePicker _picker = ImagePicker();

  File? _referenceImage;
  Uint8List? _generatedImage;
  Future<void> _pickReferenceImage() async {
    final XFile? image = await _picker.pickImage(
      source: ImageSource.gallery,
      imageQuality: 100,
    );

    if (image == null) return;

    setState(() {
      _referenceImage = File(image.path);
    });
  }

  @override
  void dispose() {
    _promptController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xff0B1020),
      appBar: AppBar(
        title: const Text("FaruPixel"),
        elevation: 0,
        backgroundColor: Colors.transparent,
      ),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              "Prompt",
              style: TextStyle(
                color: Colors.white,
                fontSize: 22,
                fontWeight: FontWeight.bold,
              ),
            ),

            const SizedBox(height: 15),

            TextField(
              controller: _promptController,
              maxLines: 5,
              style: const TextStyle(color: Colors.white),
              decoration: InputDecoration(
                hintText: "Describe the image you want...",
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

            OutlinedButton.icon(
              onPressed: _pickReferenceImage,
              icon: const Icon(Icons.add_photo_alternate),
              label: const Text("Upload Reference Image"),
            ),

            if (_referenceImage != null) ...[
              const SizedBox(height: 15),

              ClipRRect(
                borderRadius: BorderRadius.circular(18),
                child: Image.file(
                  _referenceImage!,
                  height: 180,
                  width: double.infinity,
                  fit: BoxFit.cover,
                ),
              ),
            ],

            const SizedBox(height: 20),

            SizedBox(
              width: double.infinity,
              height: 55,
              child: ElevatedButton(
                onPressed: () async {
                  setState(() {
                    _loading = true;
                  });

                  final result = await _aiService.generateImage(
                    ImageGenerationRequest(
                      prompt: _promptController.text,
                      referenceImage: _referenceImage,
                    ),
                  );

                  setState(() {
                    _loading = false;
                  });

                  if (!mounted) return;
                  setState(() {
                    _generatedImage = base64Decode(result.imageBase64!);
                  });
                  if (result.success) {
                    setState(() {
                      _generatedImage = base64Decode(result.imageBase64!);
                    });
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text("Image generated successfully"),
                      ),
                    );
                  } else {
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(content: Text(result.error ?? "Unknown error")),
                    );
                  }
                },
                child: _loading
                    ? const CircularProgressIndicator()
                    : const Text("Generate Image"),
              ),
            ),

            const SizedBox(height: 25),

            const Text(
              "Generated Images",
              style: TextStyle(
                color: Colors.white,
                fontSize: 22,
                fontWeight: FontWeight.bold,
              ),
            ),

            const SizedBox(height: 15),

            Expanded(
              child: GridView.builder(
                itemCount: _generatedImage == null ? 4 : 1,
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 2,
                  crossAxisSpacing: 12,
                  mainAxisSpacing: 12,
                ),
                itemBuilder: (context, index) {
                  return Container(
                    decoration: BoxDecoration(
                      color: const Color(0xff161B2F),
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: _generatedImage == null
                        ? const Center(
                            child: Icon(
                              Icons.image_outlined,
                              color: Colors.white38,
                              size: 48,
                            ),
                          )
                        : ClipRRect(
                            borderRadius: BorderRadius.circular(16),
                            child: Image.memory(
                              _generatedImage!,
                              fit: BoxFit.cover,
                            ),
                          ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}
