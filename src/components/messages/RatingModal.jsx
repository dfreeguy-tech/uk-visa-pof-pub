import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Star } from 'lucide-react';
import { toast } from 'sonner';

export default function RatingModal({ open, onClose, conversationId }) {
    const queryClient = useQueryClient();
    const [rating, setRating] = useState(0);
    const [feedback, setFeedback] = useState('');

    const submitRatingMutation = useMutation({
        mutationFn: async () => {
            await base44.entities.Conversation.update(conversationId, {
                rating,
                rating_feedback: feedback
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['conversation', conversationId]);
            toast.success('Thank you for your feedback!');
            onClose();
        },
        onError: () => {
            toast.error('Failed to submit rating');
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        submitRatingMutation.mutate();
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Rate Your Experience</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <Label>How would you rate our support?</Label>
                        <div className="flex justify-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    className="transition-all hover:scale-110"
                                >
                                    <Star
                                        className={`w-10 h-10 ${
                                            star <= rating
                                                ? 'fill-yellow-400 text-yellow-400'
                                                : 'text-slate-300'
                                        }`}
                                    />
                                </button>
                            ))}
                        </div>
                        {rating > 0 && (
                            <p className="text-center text-sm text-slate-600">
                                {rating === 5 && 'Excellent!'}
                                {rating === 4 && 'Good'}
                                {rating === 3 && 'Average'}
                                {rating === 2 && 'Below Average'}
                                {rating === 1 && 'Poor'}
                            </p>
                        )}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="feedback">Additional Comments (Optional)</Label>
                        <Textarea
                            id="feedback"
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            placeholder="Tell us more about your experience..."
                            className="min-h-[100px]"
                        />
                    </div>
                    <div className="flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Skip
                        </Button>
                        <Button
                            type="submit"
                            disabled={rating === 0 || submitRatingMutation.isPending}
                            className="bg-blue-600 hover:bg-blue-700"
                        >
                            {submitRatingMutation.isPending ? 'Submitting...' : 'Submit Rating'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}