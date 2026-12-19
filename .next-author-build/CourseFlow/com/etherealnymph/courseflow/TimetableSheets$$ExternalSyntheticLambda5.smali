.class public final synthetic Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda5;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic f$0:Lcom/etherealnymph/courseflow/Store$Course;

.field public final synthetic f$1:I

.field public final synthetic f$2:Lcom/etherealnymph/courseflow/MainActivity;

.field public final synthetic f$3:Lcom/etherealnymph/courseflow/Palette;

.field public final synthetic f$4:Landroid/widget/LinearLayout;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/Store$Course;ILcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Landroid/widget/LinearLayout;)V
    .registers 6

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda5;->f$0:Lcom/etherealnymph/courseflow/Store$Course;

    iput p2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda5;->f$1:I

    iput-object p3, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda5;->f$2:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda5;->f$3:Lcom/etherealnymph/courseflow/Palette;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda5;->f$4:Landroid/widget/LinearLayout;

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 5

    iget-object p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda5;->f$3:Lcom/etherealnymph/courseflow/Palette;

    iget-object v0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda5;->f$4:Landroid/widget/LinearLayout;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda5;->f$0:Lcom/etherealnymph/courseflow/Store$Course;

    iget v2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda5;->f$1:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda5;->f$2:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v1, v2, p0, p1, v0}, Lcom/etherealnymph/courseflow/Pickers;->$r8$lambda$gX0yhDPvqgMX-9ClUt_23S_E0Oc(Lcom/etherealnymph/courseflow/Store$Course;ILcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Landroid/widget/LinearLayout;)V

    return-void
.end method
