import 'package:flutter/material.dart';

import '../image_ai/ai_image_screen.dart';
import '../code_ai/ai_code_screen.dart';
import '../website_ai/ai_website_screen.dart';
import '../app_ai/ai_app_screen.dart';
import '../document_ai/ai_document_screen.dart';
import '../writer_ai/ai_writer_screen.dart';

class CreateHubScreen extends StatelessWidget {
  const CreateHubScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xff0B1020),
      appBar: AppBar(
        backgroundColor: const Color(0xff0B1020),
        elevation: 0,
        centerTitle: true,
        automaticallyImplyLeading: false,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () {
            Navigator.pop(context);
          },
        ),
        title: const Text(
          "Create with ASTRA",
          style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
        ),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: GridView.count(
          crossAxisCount: 2,
          crossAxisSpacing: 14,
          mainAxisSpacing: 14,
          childAspectRatio: 1.35,
          children: [
            _CreateCard(
              icon: Icons.image_outlined,
              title: "AI Image",
              screen: const AIImageScreen(),
            ),
            _CreateCard(
              icon: Icons.code,
              title: "AI Code",
              screen: const AICodeScreen(),
            ),
            _CreateCard(
              icon: Icons.language,
              title: "AI Website",
              screen: const AIWebsiteScreen(),
            ),
            _CreateCard(
              icon: Icons.phone_android,
              title: "AI App",
              screen: const AIAppScreen(),
            ),
            _CreateCard(
              icon: Icons.description_outlined,
              title: "AI Document",
              screen: const AIDocumentScreen(),
            ),
            _CreateCard(
              icon: Icons.edit_note,
              title: "AI Writer",
              screen: const AIWriterScreen(),
            ),
          ],
        ),
      ),
    );
  }
}

class _CreateCard extends StatelessWidget {
  final IconData icon;
  final String title;
  final Widget screen;

  const _CreateCard({
    required this.icon,
    required this.title,
    required this.screen,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: BorderRadius.circular(18),
      onTap: () {
        Navigator.push(context, MaterialPageRoute(builder: (_) => screen));
      },
      child: Container(
        decoration: BoxDecoration(
          color: const Color(0xff161B2F),
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: Colors.white10),
        ),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            CircleAvatar(
              radius: 26,
              backgroundColor: Colors.deepPurple.withValues(alpha: 0.15),
              child: Icon(icon, color: Colors.deepPurple, size: 28),
            ),
            const SizedBox(height: 10),
            Text(
              title,
              textAlign: TextAlign.center,
              style: const TextStyle(
                color: Colors.white,
                fontSize: 15,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
