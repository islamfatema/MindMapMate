import 'package:flutter/material.dart';

class QuickActions extends StatelessWidget {
  const QuickActions({super.key});

  @override
  Widget build(BuildContext context) {
    final items = [
      {
        "title": "Astra Chat",
        "icon": Icons.chat_bubble_rounded,
        "color": const Color(0xff8B5CF6),
      },
      {
        "title": "AI Image",
        "icon": Icons.image_rounded,
        "color": const Color(0xffF59E0B),
      },
      {
        "title": "AI Video",
        "icon": Icons.movie_creation_rounded,
        "color": const Color(0xffEF4444),
      },
      {
        "title": "AI Coding",
        "icon": Icons.code_rounded,
        "color": const Color(0xff06B6D4),
      },
      {
        "title": "AI Search",
        "icon": Icons.travel_explore_rounded,
        "color": const Color(0xff22C55E),
      },
      {
        "title": "AI Agents",
        "icon": Icons.smart_toy_rounded,
        "color": const Color(0xffEC4899),
      },
    ];

    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: items.length,
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        mainAxisSpacing: 14,
        crossAxisSpacing: 14,
        childAspectRatio: 1.65,
      ),
      itemBuilder: (context, index) {
        final item = items[index];

        return InkWell(
          borderRadius: BorderRadius.circular(24),
          onTap: () {},
          child: Container(
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(24),
              gradient: LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: [
                  (item["color"] as Color).withValues(alpha: .90),
                  (item["color"] as Color).withValues(alpha: .45),
                ],
              ),
              boxShadow: [
                BoxShadow(
                  color: (item["color"] as Color).withValues(alpha: .35),
                  blurRadius: 25,
                  offset: const Offset(0, 12),
                ),
              ],
            ),
            child: Padding(
              padding: const EdgeInsets.all(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  CircleAvatar(
                    radius: 26,
                    backgroundColor: Colors.white.withValues(alpha: .18),
                    child: Icon(
                      item["icon"] as IconData,
                      color: Colors.white,
                      size: 28,
                    ),
                  ),

                  const Spacer(),

                  Text(
                    item["title"] as String,
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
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
