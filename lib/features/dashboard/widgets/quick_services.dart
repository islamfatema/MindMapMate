import 'package:flutter/material.dart';

class QuickServices extends StatelessWidget {
  const QuickServices({super.key});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          "Quick Services",
          style: TextStyle(
            color: Colors.white,
            fontSize: 24,
            fontWeight: FontWeight.bold,
          ),
        ),

        const SizedBox(height: 20),

        GridView.count(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          crossAxisCount: 4,
          crossAxisSpacing: 15,
          mainAxisSpacing: 15,
          childAspectRatio: .95,
          children: const [
            _ServiceCard(
              icon: Icons.chat,
              title: "Chat",
              color: Color(0xff7C3AED),
            ),

            _ServiceCard(
              icon: Icons.image,
              title: "Image",
              color: Color(0xffEC4899),
            ),

            _ServiceCard(
              icon: Icons.videocam,
              title: "Video",
              color: Color(0xff2563EB),
            ),

            _ServiceCard(
              icon: Icons.code,
              title: "Code",
              color: Color(0xff059669),
            ),

            _ServiceCard(
              icon: Icons.language,
              title: "Search",
              color: Color(0xffF59E0B),
            ),

            _ServiceCard(
              icon: Icons.description,
              title: "Docs",
              color: Color(0xff06B6D4),
            ),

            _ServiceCard(
              icon: Icons.smart_toy,
              title: "Agents",
              color: Color(0xffEF4444),
            ),

            _ServiceCard(
              icon: Icons.account_balance_wallet,
              title: "Income",
              color: Color(0xff16A34A),
            ),
          ],
        ),
      ],
    );
  }
}

class _ServiceCard extends StatelessWidget {
  final IconData icon;
  final String title;
  final Color color;

  const _ServiceCard({
    required this.icon,
    required this.title,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: const Color(0xff161B2F),
        borderRadius: BorderRadius.circular(22),
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          CircleAvatar(
            radius: 24,
            backgroundColor: color.withValues(alpha: .15),
            child: Icon(icon, color: color, size: 26),
          ),
          const SizedBox(height: 12),
          Text(
            title,
            style: const TextStyle(
              color: Colors.white,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }
}
