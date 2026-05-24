package com.dasha.modules.receta.service;

import com.dasha.modules.receta.domain.Receta;
import com.dasha.modules.receta.domain.RecetaRepository;
import com.dasha.modules.receta.dto.RecetaRequest;
import com.dasha.modules.receta.dto.RecetaResponse;
import com.dasha.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RecetaService {

    private final RecetaRepository recetaRepository;

    public List<RecetaResponse> listar(Long empresaId) {
        return recetaRepository.findByEmpresaIdOrderByCreatedAtDesc(empresaId)
                .stream().map(RecetaResponse::fromEntity).toList();
    }

    public RecetaResponse obtener(Long id) {
        return RecetaResponse.fromEntity(recetaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Receta", id)));
    }

    public RecetaResponse crear(RecetaRequest request) {
        Receta r = new Receta();
        r.setCodigo(request.codigo());
        r.setPacienteNombre(request.pacienteNombre());
        r.setPacienteDni(request.pacienteDni());
        r.setDescripcion(request.descripcion());
        r.setFechaReceta(request.fechaReceta());
        r.setMedicoNombre(request.medicoNombre());
        r.setEmpresaId(request.empresaId());
        return RecetaResponse.fromEntity(recetaRepository.save(r));
    }

    public RecetaResponse actualizar(Long id, RecetaRequest request) {
        Receta r = recetaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Receta", id));
        r.setCodigo(request.codigo());
        r.setPacienteNombre(request.pacienteNombre());
        r.setPacienteDni(request.pacienteDni());
        r.setDescripcion(request.descripcion());
        r.setFechaReceta(request.fechaReceta());
        r.setMedicoNombre(request.medicoNombre());
        return RecetaResponse.fromEntity(recetaRepository.save(r));
    }

    public void eliminar(Long id) {
        Receta r = recetaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Receta", id));
        r.setActivo(false);
        recetaRepository.save(r);
    }
}
