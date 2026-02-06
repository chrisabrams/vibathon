import { useState } from 'react';
import confetti from 'canvas-confetti';
import { PartyPopper, Trophy, Star, Heart, Sparkles, Target } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

export function ConfettiExample() {
  const [score, setScore] = useState(0);
  const [showAchievement, setShowAchievement] = useState(false);

  const fireConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  const fireFireworks = () => {
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);

      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      });
    }, 250);
  };

  const fireSideConfetti = () => {
    const end = Date.now() + 1000;

    const frame = () => {
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#ff0000', '#00ff00', '#0000ff'],
      });
      confetti({
        particleCount: 2,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#ff0000', '#00ff00', '#0000ff'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  };

  const fireEmoji = () => {
    const scalar = 2;
    const star = confetti.shapeFromText({ text: '⭐', scalar });
    const heart = confetti.shapeFromText({ text: '❤️', scalar });

    confetti({
      spread: 160,
      particleCount: 30,
      origin: { y: 0.6 },
      shapes: [star, heart],
      scalar,
    });
  };

  const handleScorePoint = () => {
    const newScore = score + 100;
    setScore(newScore);

    // Small burst for each point
    confetti({
      particleCount: 20,
      spread: 50,
      origin: { y: 0.7 },
      colors: ['#ffd700', '#ffec8b'],
    });

    // Achievement at milestones
    if (newScore % 500 === 0) {
      setShowAchievement(true);
      fireFireworks();
      setTimeout(() => setShowAchievement(false), 3000);
    }
  };

  const resetScore = () => {
    setScore(0);
    setShowAchievement(false);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Confetti Celebrations</CardTitle>
          <CardDescription>
            Celebration animations for achievements and success moments
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Confetti Types */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Confetti Effects</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Button onClick={fireConfetti} variant="outline" className="h-auto py-4 flex-col">
                <PartyPopper className="h-6 w-6 mb-2" />
                <span className="text-xs">Basic</span>
              </Button>
              <Button onClick={fireFireworks} variant="outline" className="h-auto py-4 flex-col">
                <Sparkles className="h-6 w-6 mb-2" />
                <span className="text-xs">Fireworks</span>
              </Button>
              <Button onClick={fireSideConfetti} variant="outline" className="h-auto py-4 flex-col">
                <Star className="h-6 w-6 mb-2" />
                <span className="text-xs">Side Burst</span>
              </Button>
              <Button onClick={fireEmoji} variant="outline" className="h-auto py-4 flex-col">
                <Heart className="h-6 w-6 mb-2" />
                <span className="text-xs">Emoji</span>
              </Button>
            </div>
          </div>

          {/* Interactive Game Example */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Interactive Example: Score Points</h3>
            <div className="p-6 border rounded-md text-center space-y-4 relative overflow-hidden">
              {/* Achievement Popup */}
              {showAchievement && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10 animate-in fade-in zoom-in duration-300">
                  <div className="text-center">
                    <Trophy className="h-16 w-16 text-yellow-500 mx-auto mb-2 animate-bounce" />
                    <p className="text-2xl font-bold">Achievement Unlocked!</p>
                    <p className="text-muted-foreground">You reached {score} points!</p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Current Score</p>
                <p className="text-5xl font-bold text-primary">{score}</p>
              </div>

              <div className="flex justify-center gap-3">
                <Button size="lg" onClick={handleScorePoint}>
                  <Target className="h-5 w-5 mr-2" />
                  Score +100
                </Button>
                <Button variant="outline" onClick={resetScore}>
                  Reset
                </Button>
              </div>

              <p className="text-xs text-muted-foreground">
                Score points to see confetti. Every 500 points triggers an achievement!
              </p>
            </div>
          </div>

          {/* When to use */}
          <div className="p-4 bg-muted/30 rounded-md">
            <h4 className="text-sm font-medium mb-2">When to use confetti</h4>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• Completing a signup or onboarding flow</li>
              <li>• Achieving a milestone or high score</li>
              <li>• Successful purchase or subscription</li>
              <li>• Completing a challenge or quest</li>
              <li>• Celebrating user achievements</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: canvas-confetti</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`import confetti from 'canvas-confetti';

// Basic confetti burst
confetti({
  particleCount: 100,
  spread: 70,
  origin: { y: 0.6 }
});

// Fireworks effect
const duration = 3000;
const end = Date.now() + duration;

const interval = setInterval(() => {
  if (Date.now() > end) return clearInterval(interval);

  confetti({
    particleCount: 50,
    startVelocity: 30,
    spread: 360,
    origin: {
      x: Math.random(),
      y: Math.random() - 0.2
    }
  });
}, 250);

// Emoji confetti
const star = confetti.shapeFromText({ text: '⭐', scalar: 2 });
confetti({
  shapes: [star],
  particleCount: 30,
  spread: 160
});`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
