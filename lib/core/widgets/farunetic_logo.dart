import 'package:flutter/material.dart';

class FaruneticLogo extends StatelessWidget {
  final double size;
  final bool showText;

  const FaruneticLogo({super.key, this.size = 60, this.showText = true});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        ClipRRect(
          borderRadius: BorderRadius.circular(size / 4),
          child: Image.asset(
            "assets/images/farunetic_logo.png",
            width: size,
            height: size,
            fit: BoxFit.cover,
          ),
        ),

        if (showText) ...[
          const SizedBox(width: 14),

          const Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                "FARUNETIC",
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 28,
                  fontWeight: FontWeight.w900,
                  letterSpacing: 2,
                ),
              ),

              SizedBox(height: 2),

              Text(
                "Powered by ASTRA AI",
                style: TextStyle(
                  color: Colors.white70,
                  fontSize: 12,
                  letterSpacing: 1,
                ),
              ),
            ],
          ),
        ],
      ],
    );
  }
}
