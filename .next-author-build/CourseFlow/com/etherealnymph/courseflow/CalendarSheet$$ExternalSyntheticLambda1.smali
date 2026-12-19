.class public final synthetic Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda1;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/MainActivity;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/Palette;

.field public final synthetic f$2:[Ljava/time/LocalDate;

.field public final synthetic f$3:Landroid/widget/TextView;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;[Ljava/time/LocalDate;Landroid/widget/TextView;I)V
    .registers 6

    .line 0
    iput p5, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda1;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda1;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda1;->f$1:Lcom/etherealnymph/courseflow/Palette;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda1;->f$2:[Ljava/time/LocalDate;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda1;->f$3:Landroid/widget/TextView;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 7

    iget p1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda1;->$r8$classId:I

    iget-object v0, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda1;->f$1:Lcom/etherealnymph/courseflow/Palette;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda1;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v2, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda1;->f$3:Landroid/widget/TextView;

    const/4 v3, 0x0

    iget-object p0, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda1;->f$2:[Ljava/time/LocalDate;

    packed-switch p1, :pswitch_data_26

    goto :goto_1a

    .line 197
    :pswitch_f
    aget-object p1, p0, v3

    new-instance v4, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda5;

    invoke-direct {v4, p0, v2, v3}, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda5;-><init>([Ljava/time/LocalDate;Landroid/widget/TextView;I)V

    invoke-static {v1, v0, p1, v4}, Lcom/etherealnymph/courseflow/Pickers;->date(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/time/LocalDate;Lcom/etherealnymph/courseflow/Pickers$OnDate;)V

    return-void

    .line 43
    :goto_1a
    aget-object p1, p0, v3

    new-instance v3, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda5;

    const/4 v4, 0x1

    invoke-direct {v3, p0, v2, v4}, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda5;-><init>([Ljava/time/LocalDate;Landroid/widget/TextView;I)V

    invoke-static {v1, v0, p1, v3}, Lcom/etherealnymph/courseflow/Pickers;->date(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/time/LocalDate;Lcom/etherealnymph/courseflow/Pickers$OnDate;)V

    return-void

    :pswitch_data_26
    .packed-switch 0x0
        :pswitch_f
    .end packed-switch
.end method
