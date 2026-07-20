import 'package:flutter/material.dart';
import '../../astra/astra_screen.dart';

class AIGrid extends StatelessWidget {
  const AIGrid({super.key});

  @override
  Widget build(BuildContext context) {
    final items = [
      {
        "title": "ASTRA Chat",
        "icon": Icons.smart_toy,
        "color": const Color(0xff8B5CF6),
      },
      {
        "title": "AI Image",
        "icon": Icons.image,
        "color": const Color(0xffEC4899),
      },
      {
        "title": "AI Video",
        "icon": Icons.movie,
        "color": const Color(0xffEF4444),
      },
      {
        "title": "AI Voice",
        "icon": Icons.mic,
        "color": const Color(0xff06B6D4),
      },
      {
        "title": "AI Coding",
        "icon": Icons.code,
        "color": const Color(0xff3B82F6),
      },
      {
        "title": "AI Search",
        "icon": Icons.search,
        "color": const Color(0xff22C55E),
      },
      {
        "title": "AI Agents",
        "icon": Icons.psychology,
        "color": const Color(0xffF59E0B),
      },
      {
        "title": "Marketplace",
        "icon": Icons.store,
        "color": const Color(0xff6366F1),
      },
    ];

    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: items.length,
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        crossAxisSpacing: 18,
        mainAxisSpacing: 18,
        childAspectRatio: 1.15,
      ),
      itemBuilder: (context, index) {
        final item = items[index];

        return InkWell(
          borderRadius: BorderRadius.circular(22),
          onTap: () {
            if (item["title"] == "ASTRA Chat") {
              Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => const AstraScreen()),
              );
            } else {
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(content: Text("${item["title"]} Coming Soon")),
              );
            }
          },
          child: Container(
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(22),
              gradient: LinearGradient(
                colors: [
                  (item["color"] as Color).withValues(alpha: .90),
                  (item["color"] as Color).withValues(alpha: .50),
                ],
              ),
              boxShadow: [
                BoxShadow(
                  color: (item["color"] as Color).withValues(alpha: .35),
                  blurRadius: 20,
                ),
              ],
            ),
            child: Padding(
              padding: const EdgeInsets.all(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  CircleAvatar(
                    radius: 24,
                    backgroundColor: Colors.white.withValues(alpha: .20),
                    child: Icon(item["icon"] as IconData, color: Colors.white),
                  ),

                  const Spacer(),

                  Text(
                    item["title"] as String,
                    style: const TextStyle(
                      color: Colors.white,
                      fontWeight: FontWeight.bold,
                      fontSize: 18,
                    ),
                  ),

                  const SizedBox(height: 6),

                  const Text("Open", style: TextStyle(color: Colors.white70)),
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}
