import 'package:flutter/material.dart';

class StatsCard extends StatelessWidget {
  const StatsCard({super.key});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          "Statistics",
          style: TextStyle(
            color: Colors.white,
            fontSize: 24,
            fontWeight: FontWeight.bold,
          ),
        ),

        const SizedBox(height: 20),

        Row(
          children: const [
            Expanded(
              child: _StatItem(
                title: "Projects",
                value: "12",
                icon: Icons.folder,
                color: Color(0xff7C3AED),
              ),
            ),
            SizedBox(width: 16),
            Expanded(
              child: _StatItem(
                title: "Income",
                value: "\$0",
                icon: Icons.attach_money,
                color: Color(0xff16A34A),
              ),
            ),
          ],
        ),

        const SizedBox(height: 16),

        Row(
          children: const [
            Expanded(
              child: _StatItem(
                title: "Tasks",
                value: "8",
                icon: Icons.check_circle,
                color: Color(0xff2563EB),
              ),
            ),
            SizedBox(width: 16),
            Expanded(
              child: _StatItem(
                title: "AI Chats",
                value: "25",
                icon: Icons.smart_toy,
                color: Color(0xffEC4899),
              ),
            ),
          ],
        ),
      ],
    );
  }
}

class _StatItem extends StatelessWidget {
  final String title;
  final String value;
  final IconData icon;
  final Color color;

  const _StatItem({
    required this.title,
    required this.value,
    required this.icon,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xff161B2F),
        borderRadius: BorderRadius.circular(22),
      ),
      child: Column(
        children: [
          CircleAvatar(
            radius: 22,
            backgroundColor: color.withValues(alpha: .15),
            child: Icon(icon, color: color),
          ),
          const SizedBox(height: 14),
          Text(
            value,
            style: const TextStyle(
              color: Colors.white,
              fontSize: 24,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 6),
          Text(title, style: const TextStyle(color: Colors.white70)),
        ],
      ),
    );
  }
}
